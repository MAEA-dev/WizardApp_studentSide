export const DEFAULT_WIZARD_AVATAR = "baseBody";

export const WIZARD_AVATARS = {
  baseBody: {
    id: "baseBody",
    name: "Apprentice",
    description: "Your customizable wizard.",
    attackEffect: "blast",
    animations: {
      idle: {
        source: require("../assets/images/baseBody.png"),
        frameCount: 3,
        fps: 5,
      },
    },
  },
};

export const getWizardAvatar = (avatarId) =>
  WIZARD_AVATARS[avatarId] ||
  WIZARD_AVATARS[DEFAULT_WIZARD_AVATAR];

export const getWizardAvatarId = (avatarId) =>
  WIZARD_AVATARS[avatarId]
    ? avatarId
    : DEFAULT_WIZARD_AVATAR;

export const getAllWizardAvatars = () =>
  Object.values(WIZARD_AVATARS);

export const hasWizardAvatar = (avatarId) =>
  Object.prototype.hasOwnProperty.call(
    WIZARD_AVATARS,
    avatarId
  );

export const getWizardAnimation = (avatarId, animation = "idle") => {
  const avatar = getWizardAvatar(avatarId);

  return (
    avatar.animations[animation] ||
    avatar.animations.idle
  );
};
