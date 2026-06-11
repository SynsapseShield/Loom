const requiredFields = [
  "id",
  "name",
  "category",
  "strengths",
  "preferredPromptStyle",
  "commonFailureModes",
  "translationAdvice"
];

const allowedCategories = new Set(["chat", "api", "coding-agent", "local-model"]);

export function validateSurfaceProfiles(surfaceProfiles) {
  if (!Array.isArray(surfaceProfiles)) return ["surfaceProfiles.json must export an array."];

  const ids = new Set();
  const errors = [];

  surfaceProfiles.forEach((profile, index) => {
    requiredFields.forEach((field) => {
      if (!(field in profile)) errors.push(`Surface profile at index ${index} is missing "${field}".`);
    });

    if (profile.id) {
      if (ids.has(profile.id)) errors.push(`Duplicate surface profile id "${profile.id}".`);
      ids.add(profile.id);
    }

    if (profile.category && !allowedCategories.has(profile.category)) {
      errors.push(`${profile.id} category must be chat, api, coding-agent, or local-model.`);
    }

    ["strengths", "preferredPromptStyle", "commonFailureModes", "translationAdvice"].forEach((field) => {
      if (profile[field] && !Array.isArray(profile[field])) {
        errors.push(`${profile.id} ${field} must be an array.`);
      }
    });
  });

  return errors;
}

export function findSurfaceProfile(surfaceProfiles, profileId) {
  return surfaceProfiles.find((profile) => profile.id === profileId) || null;
}
