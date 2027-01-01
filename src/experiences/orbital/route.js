import { collections, skills, experience, education, social, companyUrl } from "../../data/portfolio.js";
const [projects, research, credentials, hack] = collections.map((c) => c.entries);
export const certificates = credentials;
export const rooms = [
    {
        title: "Mission control",
        lines: ["Pula Aquib Younis", "Select a module or use the flight controls to explore."],
    },
    ...projects.map(([title, stack, summary, detail, url]) => ({
        title,
        lines: [stack, summary, detail],
        links: { Repository: url },
    })),
    {
        title: "Crew file",
        lines: [
            "Pula Aquib Younis",
            "Full-stack developer at Cyberwarfare.live. I work with language models, deep learning and the MERN stack. Outside of code, I sketch and watch documentaries about space.",
            ...education.map((e) => e.join(" / ")),
        ],
    },
    {
        title: "Experience",
        lines: experience.flatMap((e) => [e.title + " / " + e.dates, ...e.highlights]),
        links: { "Cyberwarfare.live": companyUrl },
    },
    { title: "Skills", lines: Object.entries(skills).map((e) => e.join(" — ")) },
    { title: "Research", lines: research[0], path: "/research" },
    { title: "Hackathons", lines: hack[0], path: "/hackathons" },
    {
        title: "Certificates",
        lines: ["Look through the telescope", "Seven credentials in orbit"],
        scope: true,
    },
    {
        title: "Communications",
        lines: ["Pula Aquib Younis", "aquibyounis2@gmail.com", "Cycle the airlock for a spacewalk."],
        links: { Email: "mailto:aquibyounis2@gmail.com", ...social },
    },
];
export const hall = {
    title: "Projects",
    lines: ["Select a project bay."],
    screen: [7, 21.59, 0],
    angle: Math.PI,
};
export const screens = [...rooms, hall];
export const flight = [],
    links = [],
    stops = [];
const half = Math.PI / 2;
function key(x, y, z = 0, yaw = 0, pitch = 0) {
    const i = flight.length;
    flight.push([x, y, z, yaw, pitch]);
    links.push([]);
    if (i) connect(i - 1, i);
    return i;
}
function connect(a, b) {
    links[a].push(b);
    links[b].push(a);
}
function stop(room, at, sector) {
    Object.assign(room, { at, sector, z: flight[at][2] });
    stops.push(room);
}
const berth = { title: "Crew berth" };
stop(berth, key(-0.17, -1.21, -0.36, 0, 0.2), "Crew");
key(-0.17, -1.18, -0.12);
for (const y of [0.16, 3, 6, 9.4, 11, 14]) key(0, y);
function capsule(y, side, room, sector) {
    const a = side * half;
    const node = key(0, y, 0, -a);
    key(2.5 * side, y, 0, -a);
    if (rooms.includes(room)) {
        room.screen = [9.36 * side, y, 0];
        room.angle = a;
    }
    stop(room, key(side * (room === rooms[0] ? 5.95 : 6.57), y, 0, -a), sector);
    key(2.5 * side, y, 0, -a);
    connect(node, key(0, y));
}
capsule(17, -1, rooms[0], "Command");
capsule(17, 1, { title: "Suit room" }, "Crew");
key(0, 20);
capsule(23, -1, { title: "Gym" }, "Crew");
const junction = key(0, 23, 0, -half);
key(3, 23, 0, -half);
key(7, 23, 0, -half);
stop(hall, key(7, 24.14, 0, -Math.PI), "Work");
const trunk = key(7, 23, 0, -half);
const nodes = [];
for (let i = 1; i <= 7; i++) {
    const x = 14 + 6 * Math.floor((i - 1) / 2),
        d = i % 2 ? 1 : -1,
        a = d === 1 ? 0 : Math.PI;
    const base = key(x, 23, 0, -a);
    if (i % 2) nodes.push(base);
    key(x, 23 + 2.6 * d, 0, -a);
    Object.assign(rooms[i], { screen: [x, 23 + 7.36 * d, 0], angle: a });
    stop(rooms[i], key(x, 23 + 4.62 * d, 0, -a), "Projects");
    key(x, 23 + 2.6 * d, 0, -a);
    connect(base, key(x, 23, 0, -half));
}
for (const i of nodes.reverse()) connect(i, key(flight[i][0], 23, 0, half));
connect(trunk, key(7, 23, 0, half));
connect(junction, key(0, 23));
for (const [y, left, right, sector] of [
    [29, rooms[8], rooms[9], "Profile"],
    [35, rooms[10], rooms[11], "Lab"],
    [41, rooms[12], rooms[13], "Lab"],
    [47, { title: "Hydroponics" }, rooms[14], "Crew"],
]) {
    key(0, y - 3);
    capsule(y, -1, left, sector);
    capsule(y, 1, right, sector);
}
const evaJunction = key(0, 53);
key(0, 56);
stop({ title: "Earth observatory" }, key(0, 59.14), "Crew");
key(0, 56);
export const airlock = key(0, 53, 0, -half);
connect(evaJunction, airlock);
key(3, 53, 0, -half);
stop({ title: "EVA pod" }, key(6.2, 53, 0, -half), "Crew");
key(9, 53, 0, -half);
key(12, 53, 2, -half, 0.28);
key(14, 55, 5, -0.2, 0.13);
key(14, 58, 9, 1.65, -0.35);
key(12, 65, 17, 2.82, -0.52);
key(10, 78, 31, 3.05, -0.59);
key(8, 99, 61, Math.PI, -0.71);
key(6, 148, 116, Math.PI, -0.79);
key(6, 258, 225, Math.PI, -0.79);
key(0, 420, 290, Math.PI, -0.79);
key(-18, 690, 360, Math.PI, -0.76);
key(-40, 1120, 510, Math.PI, -0.73);
key(-85, 1780, 700, Math.PI, -0.69);
key(-150, 2650, 950, Math.PI, -0.64);
key(-240, 3720, 1280, Math.PI, -0.59);
key(-370, 5140, 1660, Math.PI, -0.54);
key(-560, 7060, 2190, Math.PI, -0.5);
export const end = flight.length - 1;
export const categories = [rooms[0], hall, ...rooms.slice(8), ...stops.filter((r) => !screens.includes(r))];
export function course(from, to) {
    const queue = [from],
        previous = new Map([[from, null]]);
    for (const node of queue) {
        if (node === to) break;
        for (const step of links[node])
            if (!previous.has(step)) {
                previous.set(step, node);
                queue.push(step);
            }
    }
    const path = [];
    for (let i = to; i != null; i = previous.get(i)) path.unshift(i);
    return path;
}
