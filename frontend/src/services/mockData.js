// ─── Driver Statistics (Historical / Career) ────────────────────────────────
export const mockDriverStats = [
    { driver_number: 1,  full_name: 'Max Verstappen',   last_name: 'Verstappen', team_name: 'Red Bull Racing', team_colour: '3671C6', wins: 61,  poles: 40,  fastest_laps: 32, avg_finish: 2.1, podiums: 107, points_2024: 437, nationality: 'NLD', age: 26, seasons: 9  },
    { driver_number: 44, full_name: 'Lewis Hamilton',   last_name: 'Hamilton',   team_name: 'Mercedes',        team_colour: '27F4D2', wins: 105, poles: 104, fastest_laps: 67, avg_finish: 3.2, podiums: 201, points_2024: 174, nationality: 'GBR', age: 39, seasons: 18 },
    { driver_number: 16, full_name: 'Charles Leclerc',  last_name: 'Leclerc',    team_name: 'Ferrari',         team_colour: 'E80020', wins: 8,   poles: 26,  fastest_laps: 10, avg_finish: 4.8, podiums: 41,  points_2024: 356, nationality: 'MON', age: 26, seasons: 7  },
    { driver_number: 4,  full_name: 'Lando Norris',     last_name: 'Norris',     team_name: 'McLaren',         team_colour: 'FF8000', wins: 4,   poles: 5,   fastest_laps: 9,  avg_finish: 5.1, podiums: 32,  points_2024: 374, nationality: 'GBR', age: 24, seasons: 6  },
    { driver_number: 81, full_name: 'Oscar Piastri',    last_name: 'Piastri',    team_name: 'McLaren',         team_colour: 'FF8000', wins: 2,   poles: 2,   fastest_laps: 4,  avg_finish: 6.2, podiums: 12,  points_2024: 292, nationality: 'AUS', age: 23, seasons: 3  },
    { driver_number: 63, full_name: 'George Russell',   last_name: 'Russell',    team_name: 'Mercedes',        team_colour: '27F4D2', wins: 3,   poles: 4,   fastest_laps: 8,  avg_finish: 5.5, podiums: 17,  points_2024: 235, nationality: 'GBR', age: 26, seasons: 6  },
    { driver_number: 55, full_name: 'Carlos Sainz',     last_name: 'Sainz',      team_name: 'Ferrari',         team_colour: 'E80020', wins: 3,   poles: 6,   fastest_laps: 4,  avg_finish: 5.8, podiums: 27,  points_2024: 290, nationality: 'ESP', age: 30, seasons: 10 },
    { driver_number: 11, full_name: 'Sergio Perez',     last_name: 'Perez',      team_name: 'Red Bull Racing', team_colour: '3671C6', wins: 6,   poles: 3,   fastest_laps: 12, avg_finish: 4.2, podiums: 39,  points_2024: 152, nationality: 'MEX', age: 34, seasons: 14 },
    { driver_number: 14, full_name: 'Fernando Alonso',  last_name: 'Alonso',     team_name: 'Aston Martin',    team_colour: '229971', wins: 32,  poles: 22,  fastest_laps: 26, avg_finish: 6.5, podiums: 106, points_2024: 70,  nationality: 'ESP', age: 42, seasons: 21 },
    { driver_number: 18, full_name: 'Lance Stroll',     last_name: 'Stroll',     team_name: 'Aston Martin',    team_colour: '229971', wins: 0,   poles: 1,   fastest_laps: 0,  avg_finish: 9.4, podiums: 3,   points_2024: 24,  nationality: 'CAN', age: 26, seasons: 8  },
    { driver_number: 10, full_name: 'Pierre Gasly',     last_name: 'Gasly',      team_name: 'Alpine',          team_colour: '0093CC', wins: 1,   poles: 0,   fastest_laps: 2,  avg_finish: 10.1,podiums: 4,   points_2024: 42,  nationality: 'FRA', age: 28, seasons: 8  },
    { driver_number: 31, full_name: 'Esteban Ocon',     last_name: 'Ocon',       team_name: 'Alpine',          team_colour: '0093CC', wins: 1,   poles: 0,   fastest_laps: 2,  avg_finish: 11.2,podiums: 3,   points_2024: 23,  nationality: 'FRA', age: 27, seasons: 8  },
    { driver_number: 23, full_name: 'Alex Albon',       last_name: 'Albon',      team_name: 'Williams',        team_colour: '64C4FF', wins: 0,   poles: 0,   fastest_laps: 0,  avg_finish: 12.1,podiums: 2,   points_2024: 12,  nationality: 'THA', age: 28, seasons: 6  },
    { driver_number: 2,  full_name: 'Logan Sargeant',   last_name: 'Sargeant',   team_name: 'Williams',        team_colour: '64C4FF', wins: 0,   poles: 0,   fastest_laps: 0,  avg_finish: 17.8,podiums: 0,   points_2024: 1,   nationality: 'USA', age: 23, seasons: 2  },
    { driver_number: 77, full_name: 'Valtteri Bottas',  last_name: 'Bottas',     team_name: 'Kick Sauber',     team_colour: '52E252', wins: 10,  poles: 20,  fastest_laps: 19, avg_finish: 6.8, podiums: 67,  points_2024: 0,   nationality: 'FIN', age: 34, seasons: 12 },
    { driver_number: 24, full_name: 'Guanyu Zhou',      last_name: 'Zhou',       team_name: 'Kick Sauber',     team_colour: '52E252', wins: 0,   poles: 0,   fastest_laps: 0,  avg_finish: 15.2,podiums: 0,   points_2024: 0,   nationality: 'CHN', age: 25, seasons: 3  },
    { driver_number: 20, full_name: 'Kevin Magnussen',  last_name: 'Magnussen',  team_name: 'Haas',            team_colour: 'B6BABD', wins: 0,   poles: 1,   fastest_laps: 2,  avg_finish: 13.4,podiums: 1,   points_2024: 16,  nationality: 'DEN', age: 31, seasons: 10 },
    { driver_number: 27, full_name: 'Nico Hülkenberg',  last_name: 'Hulkenberg', team_name: 'Haas',            team_colour: 'B6BABD', wins: 0,   poles: 1,   fastest_laps: 2,  avg_finish: 12.9,podiums: 0,   points_2024: 31,  nationality: 'DEU', age: 36, seasons: 13 },
    { driver_number: 22, full_name: 'Yuki Tsunoda',     last_name: 'Tsunoda',    team_name: 'RB',              team_colour: '6692FF', wins: 0,   poles: 0,   fastest_laps: 1,  avg_finish: 13.8,podiums: 0,   points_2024: 30,  nationality: 'JPN', age: 24, seasons: 4  },
    { driver_number: 3,  full_name: 'Daniel Ricciardo', last_name: 'Ricciardo',  team_name: 'RB',              team_colour: '6692FF', wins: 8,   poles: 3,   fastest_laps: 16, avg_finish: 7.2, podiums: 32,  points_2024: 12,  nationality: 'AUS', age: 34, seasons: 13 },
];

// ─── Championship Standings (2024 Season Points by Round) ───────────────────
export const mockChampionshipStandings = [
    { position: 1,  driver: 'Verstappen', team: 'Red Bull',   points: 437, teamColour: '3671C6', wins: 9  },
    { position: 2,  driver: 'Norris',     team: 'McLaren',    points: 374, teamColour: 'FF8000', wins: 4  },
    { position: 3,  driver: 'Leclerc',    team: 'Ferrari',    points: 356, teamColour: 'E80020', wins: 3  },
    { position: 4,  driver: 'Piastri',    team: 'McLaren',    points: 292, teamColour: 'FF8000', wins: 2  },
    { position: 5,  driver: 'Sainz',      team: 'Ferrari',    points: 290, teamColour: 'E80020', wins: 2  },
    { position: 6,  driver: 'Russell',    team: 'Mercedes',   points: 235, teamColour: '27F4D2', wins: 1  },
    { position: 7,  driver: 'Hamilton',   team: 'Mercedes',   points: 174, teamColour: '27F4D2', wins: 2  },
    { position: 8,  driver: 'Perez',      team: 'Red Bull',   points: 152, teamColour: '3671C6', wins: 0  },
    { position: 9,  driver: 'Alonso',     team: 'Aston Martin',points: 70, teamColour: '229971', wins: 0  },
    { position: 10, driver: 'Hulkenberg', team: 'Haas',       points: 31,  teamColour: 'B6BABD', wins: 0  },
];

export const mockConstructorStandings = [
    { position: 1, team: 'McLaren',      points: 666, colour: 'FF8000', wins: 6  },
    { position: 2, team: 'Ferrari',      points: 652, colour: 'E80020', wins: 5  },
    { position: 3, team: 'Red Bull',     points: 589, colour: '3671C6', wins: 9  },
    { position: 4, team: 'Mercedes',     points: 409, colour: '27F4D2', wins: 3  },
    { position: 5, team: 'Aston Martin', points: 94,  colour: '229971', wins: 0  },
    { position: 6, team: 'RB',           points: 46,  colour: '6692FF', wins: 0  },
    { position: 7, team: 'Haas',         points: 58,  colour: 'B6BABD', wins: 0  },
    { position: 8, team: 'Alpine',       points: 65,  colour: '0093CC', wins: 0  },
    { position: 9, team: 'Williams',     points: 17,  colour: '64C4FF', wins: 0  },
    { position: 10,team: 'Kick Sauber',  points: 4,   colour: '52E252', wins: 0  },
];

// ─── Points Progression by Round (top 5 drivers) ────────────────────────────
export const mockPointsProgression = [
    { round: 1,  race: 'Bahrain',     Verstappen: 25, Norris: 8,  Leclerc: 18, Piastri: 6,  Sainz: 15  },
    { round: 2,  race: 'Saudi Arabia',Verstappen: 50, Norris: 20, Leclerc: 34, Piastri: 14, Sainz: 27  },
    { round: 3,  race: 'Australia',   Verstappen: 50, Norris: 33, Leclerc: 59, Piastri: 29, Sainz: 52  },
    { round: 4,  race: 'Japan',       Verstappen: 75, Norris: 45, Leclerc: 71, Piastri: 41, Sainz: 64  },
    { round: 5,  race: 'China',       Verstappen:100, Norris: 66, Leclerc: 83, Piastri: 54, Sainz: 76  },
    { round: 6,  race: 'Miami',       Verstappen:112, Norris:103, Leclerc: 95, Piastri: 70, Sainz: 88  },
    { round: 7,  race: 'Monaco',      Verstappen:124, Norris:115, Leclerc:120, Piastri: 82, Sainz:113  },
    { round: 8,  race: 'Canada',      Verstappen:149, Norris:133, Leclerc:138, Piastri: 94, Sainz:131  },
    { round: 9,  race: 'Spain',       Verstappen:174, Norris:155, Leclerc:150, Piastri:106, Sainz:143  },
    { round: 10, race: 'Austria',     Verstappen:199, Norris:180, Leclerc:162, Piastri:121, Sainz:155  },
    { round: 11, race: 'Britain',     Verstappen:211, Norris:214, Leclerc:174, Piastri:136, Sainz:167  },
    { round: 12, race: 'Hungary',     Verstappen:229, Norris:225, Leclerc:186, Piastri:167, Sainz:179  },
    { round: 13, race: 'Belgium',     Verstappen:242, Norris:234, Leclerc:202, Piastri:182, Sainz:194  },
    { round: 14, race: 'Netherlands', Verstappen:267, Norris:246, Leclerc:214, Piastri:194, Sainz:206  },
    { round: 15, race: 'Italy',       Verstappen:279, Norris:258, Leclerc:239, Piastri:209, Sainz:231  },
    { round: 16, race: 'Azerbaijan',  Verstappen:291, Norris:270, Leclerc:254, Piastri:224, Sainz:246  },
    { round: 17, race: 'Singapore',   Verstappen:303, Norris:295, Leclerc:272, Piastri:242, Sainz:272  },
    { round: 18, race: 'USA',         Verstappen:328, Norris:319, Leclerc:287, Piastri:257, Sainz:287  },
    { round: 19, race: 'Mexico',      Verstappen:356, Norris:331, Leclerc:299, Piastri:265, Sainz:299  },
    { round: 20, race: 'Brazil',      Verstappen:362, Norris:349, Leclerc:315, Piastri:279, Sainz:311  },
    { round: 21, race: 'Las Vegas',   Verstappen:387, Norris:362, Leclerc:331, Piastri:287, Sainz:311  },
    { round: 22, race: 'Qatar',       Verstappen:412, Norris:374, Leclerc:347, Piastri:292, Sainz:314  },
    { round: 23, race: 'Abu Dhabi',   Verstappen:437, Norris:374, Leclerc:356, Piastri:292, Sainz:290  },
];

// ─── Race Results (2024 Season – latest races) ──────────────────────────────
export const mockRecentResults = [
    {
        round: 23, race: 'Abu Dhabi Grand Prix', circuit: 'Yas Marina Circuit',
        date: '2024-12-08', winner: 'Lando Norris', winnerTeam: 'McLaren',
        fastestLap: 'Carlos Sainz', polePosition: 'Lando Norris',
        results: [
            { pos: 1,  driver: 'Norris',     team: 'McLaren',      time: '1:26:00.013', points: 25, colour: 'FF8000' },
            { pos: 2,  driver: 'Leclerc',    team: 'Ferrari',      time: '+3.262',      points: 18, colour: 'E80020' },
            { pos: 3,  driver: 'Russell',    team: 'Mercedes',     time: '+5.809',      points: 15, colour: '27F4D2' },
            { pos: 4,  driver: 'Piastri',    team: 'McLaren',      time: '+12.224',     points: 12, colour: 'FF8000' },
            { pos: 5,  driver: 'Hamilton',   team: 'Mercedes',     time: '+13.891',     points: 10, colour: '27F4D2' },
            { pos: 6,  driver: 'Verstappen', team: 'Red Bull',     time: '+14.764',     points: 8,  colour: '3671C6' },
            { pos: 7,  driver: 'Sainz',      team: 'Ferrari',      time: '+16.127',     points: 6,  colour: 'E80020' },
            { pos: 8,  driver: 'Alonso',     team: 'Aston Martin', time: '+49.831',     points: 4,  colour: '229971' },
            { pos: 9,  driver: 'Gasly',      team: 'Alpine',       time: '+63.145',     points: 2,  colour: '0093CC' },
            { pos: 10, driver: 'Tsunoda',    team: 'RB',           time: '+73.291',     points: 1,  colour: '6692FF' },
        ],
    },
    {
        round: 22, race: 'Qatar Grand Prix', circuit: 'Lusail International Circuit',
        date: '2024-12-01', winner: 'Max Verstappen', winnerTeam: 'Red Bull Racing',
        fastestLap: 'Lando Norris', polePosition: 'Max Verstappen',
        results: [
            { pos: 1,  driver: 'Verstappen', team: 'Red Bull',     time: '1:26:30.641', points: 25, colour: '3671C6' },
            { pos: 2,  driver: 'Norris',     team: 'McLaren',      time: '+6.033',      points: 18, colour: 'FF8000' },
            { pos: 3,  driver: 'Leclerc',    team: 'Ferrari',      time: '+34.226',     points: 15, colour: 'E80020' },
            { pos: 4,  driver: 'Russell',    team: 'Mercedes',     time: '+39.091',     points: 12, colour: '27F4D2' },
            { pos: 5,  driver: 'Piastri',    team: 'McLaren',      time: '+40.017',     points: 10, colour: 'FF8000' },
            { pos: 6,  driver: 'Sainz',      team: 'Ferrari',      time: '+1:04.272',   points: 8,  colour: 'E80020' },
            { pos: 7,  driver: 'Hamilton',   team: 'Mercedes',     time: '+1:06.444',   points: 6,  colour: '27F4D2' },
            { pos: 8,  driver: 'Alonso',     team: 'Aston Martin', time: '+1:12.018',   points: 4,  colour: '229971' },
            { pos: 9,  driver: 'Hulkenberg', team: 'Haas',         time: '+1L',         points: 2,  colour: 'B6BABD' },
            { pos: 10, driver: 'Gasly',      team: 'Alpine',       time: '+1L',         points: 1,  colour: '0093CC' },
        ],
    },
    {
        round: 21, race: 'Las Vegas Grand Prix', circuit: 'Las Vegas Strip Circuit',
        date: '2024-11-23', winner: 'Carlos Sainz', winnerTeam: 'Ferrari',
        fastestLap: 'Max Verstappen', polePosition: 'Carlos Sainz',
        results: [
            { pos: 1,  driver: 'Sainz',      team: 'Ferrari',    time: '1:29:21.574', points: 25, colour: 'E80020' },
            { pos: 2,  driver: 'Verstappen', team: 'Red Bull',   time: '+3.521',      points: 18, colour: '3671C6' },
            { pos: 3,  driver: 'Leclerc',    team: 'Ferrari',    time: '+8.127',      points: 15, colour: 'E80020' },
            { pos: 4,  driver: 'Norris',     team: 'McLaren',    time: '+9.048',      points: 12, colour: 'FF8000' },
            { pos: 5,  driver: 'Russell',    team: 'Mercedes',   time: '+10.919',     points: 10, colour: '27F4D2' },
            { pos: 6,  driver: 'Piastri',    team: 'McLaren',    time: '+23.011',     points: 8,  colour: 'FF8000' },
            { pos: 7,  driver: 'Hamilton',   team: 'Mercedes',   time: '+24.819',     points: 6,  colour: '27F4D2' },
            { pos: 8,  driver: 'Tsunoda',    team: 'RB',         time: '+42.217',     points: 4,  colour: '6692FF' },
            { pos: 9,  driver: 'Ricciardo',  team: 'RB',         time: '+44.001',     points: 2,  colour: '6692FF' },
            { pos: 10, driver: 'Albon',      team: 'Williams',   time: '+55.332',     points: 1,  colour: '64C4FF' },
        ],
    },
];

// ─── Tire Strategy Data ──────────────────────────────────────────────────────
export const mockTireStrategy = {
    Verstappen: [
        { stint: 1, tire: 'S', laps: 20, lapStart: 1  },
        { stint: 2, tire: 'M', laps: 23, lapStart: 21 },
        { stint: 3, tire: 'H', laps: 14, lapStart: 44 },
    ],
    Norris: [
        { stint: 1, tire: 'M', laps: 28, lapStart: 1  },
        { stint: 2, tire: 'H', laps: 29, lapStart: 29 },
    ],
    Leclerc: [
        { stint: 1, tire: 'S', laps: 17, lapStart: 1  },
        { stint: 2, tire: 'H', laps: 21, lapStart: 18 },
        { stint: 3, tire: 'M', laps: 19, lapStart: 39 },
    ],
    Hamilton: [
        { stint: 1, tire: 'M', laps: 26, lapStart: 1  },
        { stint: 2, tire: 'H', laps: 31, lapStart: 27 },
    ],
    Sainz: [
        { stint: 1, tire: 'S', laps: 12, lapStart: 1  },
        { stint: 2, tire: 'M', laps: 20, lapStart: 13 },
        { stint: 3, tire: 'H', laps: 25, lapStart: 33 },
    ],
};

// ─── Simulated Lap Times ─────────────────────────────────────────────────────
export function generateMockLapTimes(driverNum, totalLaps = 57) {
    const seed = (parseInt(driverNum) || 1) % 20;
    const baseLap = 90 + seed * 0.3; // seconds, e.g. 1:30.xxx
    const laps = [];

    for (let i = 1; i <= totalLaps; i++) {
        // Simulate: first lap slower, mid-stint faster, pit lap very slow, in/out laps slower
        const pitLap = seed % 2 === 0 ? 20 : 25;
        const pitLap2 = seed % 2 === 0 ? 43 : 0;
        let lapTime = baseLap;

        if (i === 1)                               lapTime += 3.5 + Math.random() * 1;
        else if (i === pitLap || i === pitLap2)    lapTime += 22 + Math.random() * 2;
        else if (i === pitLap + 1 || i === pitLap2 + 1) lapTime += 1.2;
        else {
            // Tire degradation: lap times increase slightly then reset after pit
            const stintLap = (i > pitLap) ? i - pitLap : i;
            lapTime += stintLap * 0.025 + (Math.random() - 0.5) * 0.35;
        }

        laps.push({
            lap_number:   i,
            lap_duration: parseFloat(lapTime.toFixed(3)),
            driver_number: driverNum,
            position: null, // Will be computed elsewhere
        });
    }
    return laps;
}

// ─── Simulated Race Positions ────────────────────────────────────────────────
export function generateMockPositions(driverNum, startPos, totalLaps = 57) {
    const seed = (parseInt(driverNum) || 1) % 20;
    const positions = [];
    let pos = startPos;

    for (let i = 1; i <= totalLaps; i++) {
        // Simulate gradual position changes based on driver number
        if (i < 5) {
            pos = Math.max(1, Math.min(20, pos + Math.round((Math.random() - 0.5) * 2)));
        } else if (i % 20 === 0 && Math.random() > 0.5) {
            // Pit stop: drop a few spots then recover
            pos = Math.min(20, pos + Math.floor(Math.random() * 4) + 2);
        } else {
            // Gradual change
            const drift = Math.random() < 0.15 ? (Math.random() > 0.5 ? 1 : -1) : 0;
            pos = Math.max(1, Math.min(20, pos + drift));
        }
        positions.push({ lap: i, position: pos });
    }
    return positions;
}
