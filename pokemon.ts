import { Database } from "bun:sqlite";
import readlineSync from "readline-sync";

const db = new Database("pokemon_simple_oop.db");

db.run(`
CREATE TABLE IF NOT EXISTS results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  leader TEXT,
  room TEXT,
  member TEXT,
  pokemon TEXT,
  result TEXT
)`);


abstract class User {
  id: number;
  name: string;

  constructor(id: number, name: string) {
    this.id = id;
    this.name = name;
  }

  getInfo(): string {
    return `Name: ${this.name}`;
  }
}

class Member extends User {
  room: Room | null = null;

  joinRoom(room: Room): void {
    if (room.started) {
      console.log("Can't join. Mission already started.");
    } else {
      this.room = room;
      room.addMember(this);
      console.log(`${this.name} joined room "${room.name}"`);
    }
  }

  leaveRoom(): void {
    if (this.room === null) {
      console.log(`${this.name} is not in any room.`);
    } else if (this.room.started) {
      console.log("Can't leave. Mission is running.");
    } else {
      console.log(`${this.name} left room "${this.room.name}"`);
      this.room.removeMember(this);
      this.room = null;
    }
  }
}

class Leader extends User {
  createRoom(name: string): Room {
    console.log(`Room "${name}" created by ${this.name}`);
    return new Room(Date.now(), name, this);
  }

  startMission(room: Room, mission: Mission): void {
    if (room.leader !== this) {
      console.log("Only leader can start the mission.");
    } else {
      mission.start();        ;
      room.startMission(mission);
      console.log(`Mission started! Target: ${mission.pokemon}`);
    }
  }

  reportResult(member: Member, mission: Mission, success: boolean, room: Room): void {
    const result = success ? "Complete" : "Failed";
    console.log(`${member.name}: ${result}`);

    // บันทึกลงฐานข้อมูล
    db.run(
      "INSERT INTO results (leader, room, member, pokemon, result) VALUES (?, ?, ?, ?, ?)",
      [this.name, room.name, member.name, mission.pokemon, result]
    );
  }

  endMission(room: Room, mission: Mission): void {
    if (room.leader !== this) {
      console.log("Only leader can end the mission.");
      return;
    }

    mission.finish();
    console.log(`\nLeader ${this.name} announces results:`);

    for (let i = 0; i < room.members.length; i++) {
      const m = room.members[i];
      const ans = readlineSync.question(` - Did ${m.name} complete successfully? (done/failed): `);
      const success = ans.toLowerCase() === "done";
      this.reportResult(m, mission, success, room);
    }

    room.endMission(mission);
    console.log(`Mission "${mission.pokemon}" completed.`);
  }
}

class Room {
  id: number;
  name: string;
  leader: Leader;
  members: Member[];
  missions: Mission[];
  started: boolean;

  constructor(id: number, name: string, leader: Leader) {
    this.id = id;
    this.name = name;
    this.leader = leader;
    this.members = [];
    this.missions = [];
    this.started = false;
  }

  addMember(member: Member): void {
    this.members.push(member);
  }

  removeMember(member: Member): void {
    this.members = this.members.filter((m) => m !== member);
  }

  startMission(mission: Mission): void {
    this.started = true;
    this.missions.push(mission);
  }

  endMission(_mission: Mission): void {
    this.started = false;
  }
}

class Mission {
  id: number;
  pokemon: string;
  status: string;

  constructor(id: number, pokemon: string) {
    this.id = id;
    this.pokemon = pokemon;
    this.status = "pending";
  }

  start(): void {
    this.status = "started";
  }

  finish(): void {
    this.status = "finished";
  }
}

//Simulation
console.log("=== Pokemon Mission ===");

const leaderName = readlineSync.question("Leader name> ");
const leader = new Leader(Date.now(), leaderName);

const roomName = readlineSync.question("Room name> ");
const room = leader.createRoom(roomName);

const pokemon = readlineSync.question("Pokemon to catch> ");
const mission = new Mission(Date.now(), pokemon);

//สมาชิกเข้าห้องก่อนเริ่มภารกิจ
const m1 = new Member(Date.now(), readlineSync.question("Member 1 name> "));
const m2 = new Member(Date.now(), readlineSync.question("Member 2 name> "));

m1.joinRoom(room);
m2.joinRoom(room);

//เริ่มภารกิจหลังมีคนเข้าครบแล้ว
leader.startMission(room, mission);

//หัวหน้าสรุปผล
leader.endMission(room, mission);
