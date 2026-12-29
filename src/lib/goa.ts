// Districts and talukas of Goa, and a simplified map (RFP section 7D).

/** Kushavati is a district since 31 December 2025. */
export const districts = {
  "North Goa": ["Pernem", "Bardez", "Bicholim", "Sattari", "Tiswadi"],
  "South Goa": ["Ponda", "Mormugao", "Salcete"],
  Kushavati: ["Dharbandora", "Quepem", "Sanguem", "Canacona"],
};
export const talukas = Object.values(districts).flat().sort();

// ponytail: a hand-made outline with approximate borders. Replace `points` and `shapes` with official boundary data before public use.
/** Longitude and latitude, in 1/1000 degree from 73 E and 15 N. Talukas that touch use the same points. */
const points: Record<string, [number, number]> = {
  // Coast, north to south
  c1: [685, 725], c2: [692, 708], c3: [702, 685], c4: [713, 655], c5: [728, 622], c6: [736, 607], c7: [735, 593], c8: [750, 558],
  c9: [765, 515], c10: [771, 491], c11: [812, 500], c12: [822, 496], c13: [806, 480], c14: [800, 453], c15: [835, 445], c16: [865, 430],
  c17: [905, 412], c18: [915, 400], c19: [860, 394], c20: [822, 411], c21: [785, 415], c22: [800, 390], c23: [832, 365], c24: [885, 335],
  c25: [896, 308], c26: [911, 270], c27: [934, 190], c28: [950, 146], c29: [940, 125], c30: [935, 108], c31: [915, 88], c32: [985, 45],
  c33: [1015, 10], c34: [1045, -40], c35: [1075, -102],
  // Border with Maharashtra and Karnataka, north to south
  b1: [720, 745], b2: [770, 755], b3: [810, 798], b4: [850, 785], b5: [862, 750], b6: [902, 735], b7: [945, 700], b8: [962, 660],
  b9: [985, 635], b10: [1015, 640], b11: [1060, 660], b12: [1120, 655], b13: [1160, 638], b14: [1200, 652], b15: [1248, 630], b16: [1252, 580],
  b17: [1290, 540], b18: [1282, 490], b19: [1262, 468], b20: [1283, 430], b21: [1335, 392], b22: [1338, 340], b23: [1320, 290], b24: [1290, 230],
  b25: [1272, 170], b26: [1260, 100], b27: [1210, 35], b28: [1200, -10], b29: [1160, -50], b30: [1110, -80],
  // Rivers and borders between talukas
  i1: [760, 622], i2: [800, 636], i3: [840, 646], i4: [885, 645], i5: [912, 670], i6: [896, 620], i7: [894, 590], i8: [895, 565],
  i9: [870, 555], i10: [856, 520], i11: [840, 507], i12: [930, 540], i13: [955, 500], i14: [1000, 515], i15: [1045, 490], i16: [1040, 540],
  i17: [1020, 590], i18: [955, 460], i19: [935, 425], i20: [945, 385], i21: [985, 355], i22: [1030, 300], i23: [1060, 295], i24: [1090, 310],
  i25: [1085, 370], i26: [1075, 455], i27: [1120, 470], i28: [1190, 460], i29: [925, 355], i30: [1035, 260], i31: [1010, 210], i32: [985, 165],
  i33: [1170, 300], i34: [1240, 302], i35: [1110, 265], i36: [1100, 210], i37: [1130, 150], i38: [1120, 100], i39: [1050, 70], i40: [990, 90],
  i41: [1160, 75],
};
const shapes: Record<string, string> = {
  Pernem: "c1 c2 c3 c4 c5 c6 i1 i2 i3 i4 i5 b7 b6 b5 b4 b3 b2 b1",
  Bardez: "c6 c7 c8 c9 c10 c11 i11 i10 i9 i8 i7 i6 i4 i3 i2 i1",
  Bicholim: "i4 i6 i7 i8 i12 i13 i14 i15 i16 i17 b10 b9 b8 b7 i5",
  Sattari: "b10 i17 i16 i15 i26 i27 i28 b19 b18 b17 b16 b15 b14 b13 b12 b11",
  Tiswadi: "i11 c12 c13 c14 c15 c16 c17 i19 i18 i13 i12 i8 i9 i10",
  Ponda: "i13 i18 i19 i20 i21 i22 i23 i24 i25 i26 i15 i14",
  Mormugao: "c18 c19 c20 c21 c22 c23 c24 i29 i20",
  Salcete: "c24 c25 c26 c27 c28 i32 i31 i30 i22 i21 i20 i29",
  Dharbandora: "i26 i25 i24 i33 i34 b23 b22 b21 b20 b19 i28 i27",
  Quepem: "c28 c29 c30 i40 i39 i38 i37 i36 i35 i23 i22 i30 i31 i32",
  Sanguem: "i24 i23 i35 i36 i37 i38 i41 b27 b26 b25 b24 b23 i34 i33",
  Canacona: "c30 c31 c32 c33 c34 c35 b30 b29 b28 b27 i41 i38 i39 i40",
};

export const mapSize = { width: 384, height: 520 };
const project = ([lon, lat]: [number, number]) => [(lon - 670) * 0.5497 + 6, (812 - lat) * 0.57 - 2];

/** The shape of each taluka, and the point for its name. */
export const talukaShapes = Object.entries(shapes).map(([name, ids]) => {
  const corners = ids.split(" ").map((id) => project(points[id]));
  let [area, x, y] = [0, 0, 0];
  corners.forEach(([x1, y1], i) => {
    const [x2, y2] = corners[(i + 1) % corners.length];
    const cross = x1 * y2 - x2 * y1;
    area += cross / 2;
    x += (x1 + x2) * cross;
    y += (y1 + y2) * cross;
  });
  return {
    name,
    path: `M${corners.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}Z`,
    x: x / (6 * area),
    y: y / (6 * area),
  };
});

// Sample share of each taluka (out of 100). The live system counts the real beneficiaries.
const share: Record<string, number> = {
  Bardez: 17, Salcete: 19, Tiswadi: 13, Ponda: 12, Mormugao: 9, Bicholim: 7, Pernem: 6, Quepem: 5, Sattari: 4, Canacona: 3, Sanguem: 3, Dharbandora: 2,
};

/** Divides a total between the talukas. The parts always give the same total. */
export function byTaluka(total: number) {
  let [used, left] = [0, 100];
  return Object.entries(share).map(([taluka, percent]) => {
    const part = Math.round(((total - used) * percent) / left);
    used += part;
    left -= percent;
    return { taluka, district: Object.entries(districts).find(([, t]) => t.includes(taluka))![0], part };
  });
}
