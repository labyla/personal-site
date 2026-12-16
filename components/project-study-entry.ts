const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function studyPortraitHeight(width: number, height: number) {
  return width <= 700 ? Math.min(height * .56, width * .85) : Math.min(height * .68, width * .55);
}

export function studyEntryPose(progress: number) {
  const handoff = .9;
  const grow = 1 - (1 - clamp(progress / handoff)) ** 3;
  return {
    grow,
    lens: (1 - clamp(progress / .85)) ** 3,
    rowPortrait: clamp((1 - progress) / (1 - handoff)),
    studyPortrait: clamp((progress - .78) / (handoff - .78)),
  };
}

export function studyNeighbourDrop(progress: number, distance: number) {
  return 1 - (1 - clamp((progress - (distance - 1) * .06) / .7)) ** 4;
}
