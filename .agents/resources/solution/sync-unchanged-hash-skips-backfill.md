---
name: sync-unchanged-hash-skips-backfill
description: a resync does not fill a newly stored field on existing products → the content hash did not change, so the refresh returns "unchanged" and writes nothing
tags: backend, printify, sync, resync, backfill, content_hash, unchanged, migration
---

# A resync does not backfill a new column

## Symptom

A column was added to a synced table (`product_images.provider_variant_ids`) and the sync now writes it, but after a resync from the admin console existing products still have empty values.

## Root cause

`apply_content_sync` in the backend (`domains/catalog/printify_sync.py`) compares `content_hash(_hashable_norm(norm))` with the stored `last_content_hash` and returns `unchanged: True` without writing when they match. The hash is built from the supplier payload, so a change in what we store from the same payload does not move it.

## Fix

Add a salt key to `_hashable_norm` (`"image_links": 1`). Every stored hash then differs once, the next refresh of each product runs fully, and the following one is unchanged again. Also make the reconcile code assign the new field on existing rows, not only on new ones.

## Where it recurs

Any new field the sync starts to store from data it already read: variant attributes, artwork links, price or option mappings. Check for a hash salt before promising that a resync backfills.
