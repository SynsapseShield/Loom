const requiredProfileFields = [
  "profile_id",
  "display_name",
  "provider_family",
  "mode",
  "dialect_notes",
  "instruction_style",
  "context_front_loading",
  "tone",
  "structural_cues",
  "expectations",
  "first_repair_moves",
  "failure_modes",
  "avoid"
];

export function validateProfiles(profiles) {
  if (!Array.isArray(profiles)) {
    return ["profiles.json must export an array."];
  }

  const ids = new Set();
  const errors = [];

  profiles.forEach((profile, index) => {
    requiredProfileFields.forEach((field) => {
      if (!(field in profile)) {
        errors.push(`Profile at index ${index} is missing "${field}".`);
      }
    });

    if (profile.profile_id) {
      if (ids.has(profile.profile_id)) {
        errors.push(`Duplicate profile_id "${profile.profile_id}".`);
      }
      ids.add(profile.profile_id);
    }

    if (profile.structural_cues && !Array.isArray(profile.structural_cues)) {
      errors.push(`${profile.profile_id} structural_cues must be an array.`);
    }

    if (profile.avoid && !Array.isArray(profile.avoid)) {
      errors.push(`${profile.profile_id} avoid must be an array.`);
    }

    if (profile.first_repair_moves && !Array.isArray(profile.first_repair_moves)) {
      errors.push(`${profile.profile_id} first_repair_moves must be an array.`);
    }

    if (profile.failure_modes && !Array.isArray(profile.failure_modes)) {
      errors.push(`${profile.profile_id} failure_modes must be an array.`);
    }

    if (profile.expectations && typeof profile.expectations !== "object") {
      errors.push(`${profile.profile_id} expectations must be an object.`);
    }
  });

  return errors;
}

export function findProfile(profiles, profileId) {
  return profiles.find((profile) => profile.profile_id === profileId) || null;
}
