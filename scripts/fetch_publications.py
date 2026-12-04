#!/usr/bin/env python3
import json
import os
import re
import sys
import urllib.request
import urllib.parse
from typing import Dict, Optional

ORCID_ID = "0009-0006-2228-8123"
OUTPUT_FILE = "src/data/conferences.json"

# Placeholder for works ORCID has no publication-date for. Rendered verbatim in
# the year badge, so it is also user-visible text.
UNKNOWN_YEAR = "Unknown"


def normalize_title(title: str) -> str:
    """Normalize a title for grouping duplicates (lowercase, alphanumeric only)."""
    return re.sub(r"[^a-z0-9]", "", title.lower())


def year_sort_key(year: str) -> int:
    """Sort key for a year string, used with reverse=True (newest first).

    Years are strings because UNKNOWN_YEAR shares the field, and comparing them
    as strings puts "Unknown" above every real year ("U" > "2"), which would
    render an undated work as the most prominent publication on the resume.
    Anything non-numeric sorts below every real year instead.
    """
    return int(year) if str(year).isdigit() else -1


def pick_doi(group: dict, summaries: list) -> Optional[str]:
    """The DOI that identifies this work, from the group and its summaries.

    DOIs live on each summary and, for merged works, on the group itself. A
    work DataCite pushes for a Zenodo record lists the concept DOI as "self"
    and every release as "version-of" (galaxy-mcp: 1 + 10), in no useful
    order. Taking the first DOI picked an arbitrary release, so the entry read
    "v1.12.0" (ORCID keeps the title on the latest release) but linked to
    v1.10.0. The "self" DOI is the work itself; for Zenodo it resolves to the
    latest release. Works without relationships keep the first DOI.
    """
    first = None
    for source in [group, *summaries]:
        for ext_id in source.get("external-ids", {}).get("external-id", []):
            if ext_id.get("external-id-type") != "doi":
                continue
            value = ext_id.get("external-id-value")
            if not value:
                continue
            if ext_id.get("external-id-relationship") == "self":
                return value
            first = first or value
    return first


def get_json(url: str, headers: Optional[Dict[str, str]] = None) -> Optional[dict]:
    """Helper to fetch JSON from a URL with custom headers."""
    req = urllib.request.Request(url)
    if headers:
        for k, v in headers.items():
            req.add_header(k, v)
    try:
        with urllib.request.urlopen(req, timeout=15) as response:
            if response.status == 200:
                return json.loads(response.read().decode("utf-8"))
    except Exception as e:
        print(f"Error fetching {url}: {e}")
    return None


def fetch_crossref_metadata(doi: str) -> Optional[dict]:
    """Fetch publication metadata from Crossref by DOI."""
    # Use the 'polite' pool by identifying ourselves
    headers = {
        "User-Agent": "PublicationsFetcher/1.0 (mailto:arash.kadkhodaei@gmail.com)"
    }
    url = f"https://api.crossref.org/works/{urllib.parse.quote(doi)}"
    data = get_json(url, headers)
    if data and data.get("status") == "ok":
        return data.get("message")
    return None


def fetch_orcid_work_detail(orcid_id: str, put_code: str) -> Optional[dict]:
    """Fetch detailed work info from ORCID by put-code."""
    headers = {"Accept": "application/json"}
    url = f"https://pub.orcid.org/v3.0/{orcid_id}/work/{put_code}"
    return get_json(url, headers)


def map_orcid_type(orcid_type: str) -> str:
    """Map ORCID work type to a standard user-facing type."""
    type_map = {
        "conference-presentation": "Presentation",
        "conference-poster": "Poster",
        "journal-article": "Paper",
        "preprint": "Preprint",
        "book-chapter": "Book Chapter",
        "book": "Book",
    }
    return type_map.get(orcid_type.lower(), orcid_type.replace("-", " ").title())


def main():
    print(f"Fetching ORCID works for {ORCID_ID}...")
    headers = {"Accept": "application/json"}
    orcid_url = f"https://pub.orcid.org/v3.0/{ORCID_ID}/works"
    orcid_data = get_json(orcid_url, headers)

    if not orcid_data:
        print("Failed to fetch works from ORCID. Exiting.")
        return

    groups = orcid_data.get("group", [])
    print(f"Found {len(groups)} work groups on ORCID.")

    raw_publications = []

    for idx, group in enumerate(groups, 1):
        summaries = group.get("work-summary", [])
        if not summaries:
            continue

        # summaries[0] is the primary record for title and type, but a group
        # merges several sources describing the SAME work and the identifiers
        # are not necessarily on the first one: a hand-entered record (often
        # first) can lack the DOI and date that a Crossref-sourced sibling in
        # the same group carries. Reading only summaries[0] therefore drops a
        # DOI that is sitting one element away -- and losing the DOI also loses
        # Crossref enrichment, so the entry degrades to a bare title with a
        # single contributor and an Unknown year. Scan the whole group.
        summary = summaries[0]
        work_type = summary.get("type", "")
        mapped_type = map_orcid_type(work_type)

        def _first(getter):
            """First truthy value produced by `getter` across the group."""
            for candidate in summaries:
                value = getter(candidate)
                if value:
                    return value
            return None

        title = _first(
            lambda s: s.get("title", {}).get("title", {}).get("value", "")
        ) or ""
        put_code = _first(lambda s: s.get("put-code"))
        year = _first(
            lambda s: ((s.get("publication-date") or {}).get("year") or {}).get("value")
        )

        doi = pick_doi(group, summaries)

        print(f"[{idx}/{len(groups)}] Processing: {title}")

        contributors = []

        # Attempt to enrich using Crossref if DOI is available
        if doi:
            print(f"  Attempting to fetch Crossref metadata for DOI: {doi}")
            cr_meta = fetch_crossref_metadata(doi)
            if cr_meta:
                # Use enriched title if available
                titles = cr_meta.get("title", [])
                if titles:
                    title = titles[0]

                # Use enriched year if available
                issued = cr_meta.get("issued", {})
                date_parts = issued.get("date-parts", [])
                if date_parts and date_parts[0] and date_parts[0][0]:
                    year = str(date_parts[0][0])

                # Use enriched authors/contributors
                authors = cr_meta.get("author", [])
                for author in authors:
                    given = author.get("given", "").strip()
                    family = author.get("family", "").strip()
                    name = f"{given} {family}".strip()
                    if name:
                        contributors.append(name)
            else:
                print("  Crossref fetch failed, falling back to ORCID work details.")

        # Fallback to ORCID work details if we don't have contributors yet
        if not contributors and put_code:
            print(f"  Fetching ORCID work details for put-code: {put_code}")
            detail = fetch_orcid_work_detail(ORCID_ID, str(put_code))
            if detail:
                orcid_contribs = detail.get("contributors", {}).get("contributor", [])
                for contrib in orcid_contribs:
                    name = contrib.get("credit-name", {}).get("value", "").strip()
                    if name:
                        contributors.append(name)

        # Default fallbacks if empty
        if not year:
            year = UNKNOWN_YEAR
        if not contributors:
            contributors = ["Arash Kadkhodaei"]

        raw_publications.append(
            {
                "title": title,
                "year": year,
                "type": mapped_type,
                "doi": doi,
                "contributors": contributors,
            }
        )

    # Group publications by normalized title
    grouped_publications = {}

    for pub in raw_publications:
        norm_title = normalize_title(pub["title"])

        if norm_title not in grouped_publications:
            grouped_publications[norm_title] = {
                "title": pub["title"],
                "year": pub["year"],
                "types": [pub["type"]],
                "dois": [],
                "contributors": pub["contributors"],
            }
            if pub["doi"]:
                grouped_publications[norm_title]["dois"].append(
                    {"label": pub["doi"], "href": f"https://doi.org/{pub['doi']}", "kind": pub["type"]}
                )
        else:
            entry = grouped_publications[norm_title]
            # Add type if not already present
            if pub["type"] not in entry["types"]:
                entry["types"].append(pub["type"])
            # Add DOI if not already present
            if pub["doi"]:
                doi_href = f"https://doi.org/{pub['doi']}"
                if not any(d["href"] == doi_href for d in entry["dois"]):
                    entry["dois"].append({"label": pub["doi"], "href": doi_href, "kind": pub["type"]})
            # If our current record has a longer contributor list, use that
            if len(pub["contributors"]) > len(entry["contributors"]):
                entry["contributors"] = pub["contributors"]

    # Convert to list and clean up sorting/formatting
    final_publications = []
    for entry in grouped_publications.values():
        # Sort types for consistency (e.g. ['Presentation', 'Poster'])
        entry["types"].sort()
        # Sort DOIs by label
        entry["dois"].sort(key=lambda d: d["label"])
        final_publications.append(entry)

    # Sort: year descending (newest first), then title ascending within a year.
    # Python sorts are stable, so sorting by title first and year second gives
    # exactly that. `year` is a string and may be UNKNOWN_YEAR, so it cannot be
    # compared directly -- "Unknown" > "2026" lexicographically, which would put
    # undated works at the very top of the resume. sort_key() maps it to -1 so
    # undated entries land last instead.
    final_publications.sort(key=lambda x: x["title"])
    final_publications.sort(key=lambda x: year_sort_key(x["year"]), reverse=True)

    # Refuse to shrink. ORCID answering 200 with a truncated (or empty) group
    # list is indistinguishable here from "the works were really deleted", and
    # the caller is an unattended monthly job that opens a PR from whatever
    # this writes -- so a transient upstream degradation would otherwise ship a
    # PR deleting the entire Publications section. Growing or holding steady is
    # always fine; losing entries needs a human.
    previous = []
    if os.path.exists(OUTPUT_FILE):
        try:
            with open(OUTPUT_FILE, "r", encoding="utf-8") as f:
                previous = json.load(f)
        except (OSError, json.JSONDecodeError) as exc:
            print(f"Warning: could not read existing {OUTPUT_FILE} ({exc}).")

    if len(final_publications) < len(previous):
        print(
            f"ERROR: refusing to overwrite {OUTPUT_FILE}: ORCID returned "
            f"{len(final_publications)} publications but the file already has "
            f"{len(previous)}. This usually means a partial upstream response "
            f"rather than a real deletion. Re-run, or edit the file by hand if "
            f"the removal is intentional."
        )
        sys.exit(1)

    # Write out the JSON
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        json.dump(final_publications, f, indent=2, ensure_ascii=False)
        f.write("\n")

    print(
        f"Successfully updated {OUTPUT_FILE} with {len(final_publications)} grouped publications."
    )


if __name__ == "__main__":
    main()
