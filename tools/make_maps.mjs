// Makes data/maps.json: the map contours behind each leader, without names.
// Usage: node tools/make_maps.mjs <source folder>
// The source folder holds three GeoJSON files:
//   countries.json  Natural Earth 1:10m, ne_10m_admin_0_countries.geojson (public domain)
//   states.json     Natural Earth 1:10m, ne_10m_admin_1_states_provinces.geojson (public domain)
//   counties.json   US counties of the US Census Bureau, geojson-counties-fips.json of plotly/datasets

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { ROOM, LEADER_MAP } from "../src/view/look.js";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "data", "maps.json");
const ASPECT = ROOM.MAP_WIDTH / ROOM.MAP_HEIGHT;
const RAD = Math.PI / 180;
// Lengths are parts of the map height. The largest error of a simplified line, and the smallest contour.
const TOLERANCE = 0.003;
const MIN_SIZE = 0.02;
// The lines reach this far from the center of the region, so that they fill the map for each place of
// LEADER_MAP in src/view/look.js.
const REACH_X = Math.max(1 - LEADER_MAP.LEFT, LEADER_MAP.RIGHT) * ASPECT + 0.02;
const REACH_Y = Math.max(LEADER_MAP.PLACE_Y, 1 - LEADER_MAP.PLACE_Y) + 0.02;

const country = (names) => ({ file: "countries.json", test: (p) => names.includes(p.ADMIN) });
const state = (names) => ({ file: "states.json", test: (p) => names.includes(p.name_en) });
const county = (codes) => ({ file: "counties.json", test: (p) => codes.includes(p.STATE + p.COUNTY) });
const countiesOf = (states) => ({ file: "counties.json", test: (p) => states.includes(p.STATE) });

// center: longitude and latitude of the center of the region.
// span: degrees of latitude from the bottom to the top of the map.
// focus: the region of the leader, in a bright line. around: the contours around it, in a thin line.
const MAPS = {
    // Greenland.
    trump: { center: [-41, 71.5], span: 36,
        focus: country(["Greenland"]), around: country(["Canada", "Iceland", "Norway", "United Kingdom", "Ireland", "Faroe Islands"]) },
    // North Korea.
    kim: { center: [127.4, 40.3], span: 8,
        focus: country(["North Korea"]), around: country(["South Korea", "China", "Russia", "Japan"]) },
    // Crimea, and the Zaporizhzhia region with Mala Tokmachka.
    putin: { center: [34.9, 46.25], span: 5.7,
        focus: state(["Autonomous Republic of Crimea", "Sevastopol", "Zaporizhzhia"]),
        around: country(["Ukraine", "Russia", "Moldova", "Romania"]), more: state(["Kherson", "Donetsk"]) },
    // Taiwan.
    xi: { center: [120.95, 23.6], span: 5.2,
        focus: country(["Taiwan"]), around: country(["China", "Japan", "Philippines"]) },
    // Northern Virginia, the largest data center area: Loudoun, Fairfax and Prince William County.
    agi: { center: [-77.5, 38.91], span: 1.25,
        focus: county(["51107", "51059", "51153"]), around: countiesOf(["51", "24", "11", "54"]) }
};

const source = process.argv[2];
if (!source) {
    console.error("Usage: node tools/make_maps.mjs <source folder>");
    process.exit(1);
}
const files = new Map();
function features(rule) {
    if (!files.has(rule.file)) files.set(rule.file, JSON.parse(readFileSync(join(source, rule.file), "utf8")).features);
    return files.get(rule.file).filter((feature) => rule.test(feature.properties));
}

function rings(geometry) {
    const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
    return polygons.flat();
}

// Lambert azimuthal equal-area projection around the center. Null for a point on the far side of the globe.
function projection(map) {
    const [lon0, lat0] = map.center.map((value) => value * RAD);
    const scale = 1 / (map.span * RAD);
    return ([lon, lat]) => {
        const l = lon * RAD - lon0;
        const f = lat * RAD;
        const cos = Math.sin(lat0) * Math.sin(f) + Math.cos(lat0) * Math.cos(f) * Math.cos(l);
        if (cos < 0) return null;
        const k = Math.sqrt(2 / (1 + cos)) * scale;
        return [
            k * Math.cos(f) * Math.sin(l),
            -k * (Math.cos(lat0) * Math.sin(f) - Math.sin(lat0) * Math.cos(f) * Math.cos(l))
        ];
    };
}

const inside = (p) => p && Math.abs(p[0]) < REACH_X && Math.abs(p[1]) < REACH_Y;

// Cuts a ring into the lines that are on the map. Each line keeps one point outside at each end.
function cut(points) {
    if (points.every(inside)) return [points];
    const lines = [];
    let line = null;
    for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const b = points[i];
        if (a && b && (inside(a) || inside(b))) {
            if (!line) lines.push(line = [a]);
            line.push(b);
        } else {
            line = null;
        }
    }
    return lines;
}

// Douglas-Peucker.
function simplify(points) {
    if (points.length < 3) return points;
    const a = points[0];
    const b = points[points.length - 1];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.hypot(dx, dy);
    let far = 0;
    let index = 0;
    for (let i = 1; i < points.length - 1; i++) {
        const p = points[i];
        const d = length === 0 ? Math.hypot(p[0] - a[0], p[1] - a[1]) : Math.abs(dy * (p[0] - a[0]) - dx * (p[1] - a[1])) / length;
        if (d > far) {
            far = d;
            index = i;
        }
    }
    if (far <= TOLERANCE) return [a, b];
    return simplify(points.slice(0, index + 1)).slice(0, -1).concat(simplify(points.slice(index)));
}

function size(points) {
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
}

// The lines of the map as flat lists x, y, x, y from the center of the region. y points down.
function contours(map, rules) {
    const project = projection(map);
    const lines = rules.flatMap(features).flatMap((feature) => rings(feature.geometry)).flatMap((ring) => cut(ring.map(project)));
    return lines.filter((line) => size(line) >= MIN_SIZE).map(simplify)
        .map((line) => line.flatMap(([x, y]) => [Number(x.toFixed(3)), Number(y.toFixed(3))]));
}

const result = {};
for (const [id, map] of Object.entries(MAPS)) {
    result[id] = { focus: contours(map, [map.focus]), around: contours(map, [map.around, map.more].filter(Boolean)) };
}
const text = Object.entries(result).map(([id, map]) => "  " + JSON.stringify(id) + ": {\n" + ["focus", "around"].map((name) =>
    "    " + JSON.stringify(name) + ": [\n" + map[name].map((line) => "      " + JSON.stringify(line)).join(",\n") + "\n    ]").join(",\n") + "\n  }").join(",\n");
writeFileSync(OUT, "{\n" + text + "\n}\n");
for (const [id, map] of Object.entries(result)) console.log(id + ": " + map.focus.length + " focus lines, " + map.around.length + " lines around");
