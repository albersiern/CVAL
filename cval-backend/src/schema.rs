// @generated automatically by Diesel CLI.

diesel::table! {
    cval_files (id) {
        id -> Nullable<Integer>,
        name -> Text,
        content -> Text,
        binary_data -> Nullable<Binary>,
        created_at -> Timestamp,
        updated_at -> Nullable<Timestamp>,
    }
}
