# Catalog display and classification review

`catalog-type-corrections.json` records 31 verified corrections to the `type` field of existing `dataofhosp/hospitals` documents: 19 private and 12 military facilities. Each entry includes the existing document ID, expected old value, governorate, name and supporting source.

Sources: the [Private Hospitals Association member directory](https://phajordan.org/عمان) and its governorate pages, and the [Royal Medical Services hospital directory](https://jrms.jaf.mil.jo/contents/Hospitalsar.aspx). The website's four existing facility categories remain unchanged.

The live correction updates only the hospital-level `type`, after checking the current name, governorate, old type and document update time. The booking UI filters by that field, and the API derives the booking's facility type from the selected hospital. IDs, department and doctor paths, access mappings, patient profiles and existing bookings are preserved. Old denormalized department metadata is not used to filter facility categories and is left unchanged.

Some existing catalog records have similar or shortened names (for example, “مستشفى الأمل” or “المستشفى الأردني”). These are not reclassified by guessing. Similar records are not merged because their doctor placements and historical booking references may differ. This correction is not a certification of the entire catalog or its schedules.

Unverified numeric fees are no longer shown on department cards or the booking review. The review asks patients to confirm fees with the medical facility. Existing backend price fields remain compatible with existing records; the application does not charge a payment.
