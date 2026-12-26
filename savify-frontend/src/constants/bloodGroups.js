export const BLOOD_GROUP_LABEL_TO_ENUM = {
  "A+": "A_POSITIVE",
  "A-": "A_NEGATIVE",
  "B+": "B_POSITIVE",
  "B-": "B_NEGATIVE",
  "AB+": "AB_POSITIVE",
  "AB-": "AB_NEGATIVE",
  "O+": "O_POSITIVE",
  "O-": "O_NEGATIVE",
};

export const BLOOD_GROUP_ENUM_TO_LABEL = Object.fromEntries(
  Object.entries(BLOOD_GROUP_LABEL_TO_ENUM).map(([label, value]) => [value, label])
);

export const BLOOD_GROUP_LABELS = Object.keys(BLOOD_GROUP_LABEL_TO_ENUM);
