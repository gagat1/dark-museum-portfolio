/** All spatial dimensions, in meters (1 unit = 1 m). */
export const LAYOUT = {
  // Gallery room
  wallHeight: 4.6,
  ceilingHeight: 4.6,
  wallZ: 0,
  roomDepth: 16,
  endPadding: 7, // empty wall beyond the first/last frame (fades to black)
  frameSpacing: 1.2, // gap between neighbouring frames
  zoneGap: 2.2, // extra gap between zones
  frameCenterY: 1.7,
  artMaxHeight: 1.55,
  artMaxWidth: 2.4,
  matWidth: 0.1,
  frameBorder: 0.045,
  frameDepth: 0.05,
  deviceBezel: 0.05,
  plaque: { width: 0.44, height: 0.21, offsetX: 0.22, y: 1.12 },
  signY: 3.42,
  lampY: 4.25,
  coneBottomY: 0.55,

  // Camera
  cameraHeight: 1.6,
  cameraDistance: 7.2, // distance from the wall on the rail
  lookHeight: 2.05,
  fov: 52,
  railOverscroll: 1.4, // rubber-band distance past the ends
  parallaxMaxDeg: 4,

  // Lobby (placed far behind the gallery camera so fog hides it)
  lobbyZ: 70,
  door: { width: 3, height: 4, leafDepth: 0.08 },
  lobbyCameraDistance: 10.5,
}
