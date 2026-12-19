# Data credits

## Bible text

The KJV transcription comes from [Arul John](https://github.com/aruljohn/Bible-kjv/tree/a9aa4e55afbb3e095f57e4b14cd1f22c5ee8d7c9). The [MIT notice](shared/LICENSE.txt) covers the contributor's work. The underlying King James Version is public domain in the US. The UK has separate Crown rights in the Authorized Version. The transcription license alone does not establish worldwide distribution rights. Check territorial rights before distributing.

To rebuild shared/text.js, unpack the linked commit and run python3 index.py /path/to/unpacked-tree. The script normalizes whitespace at verse boundaries and adds a lowercase word index.

## Cross-references

[OpenBible.info Bible Cross References](https://www.openbible.info/labs/cross-references/) by OpenBible.info, 7 December 2026, [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). The adapted links in shared/links.js retain CC BY 4.0. They are mapped to KJV verse IDs, filtered for resolvable, non-self-containing ranges and nonnegative scores, deduplicated and ranked by votes. No endorsement is implied.

Run python3 references.py /path/to/cross-references.zip with the [source archive](https://a.openbible.info/data/cross-references.zip). This URL changes over time. The ZIP used here had SHA-256 ec8144fd34f09d0f4790f1ea13f38a61d3e9d2ac98852343a9f2647c9781d85f. Update the attribution date when refreshing the data. Neither source download is needed to build the app.
