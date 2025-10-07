import { Database } from "bun:sqlite";

const db = new Database("pokemon_simple_oop.db");

const rows = db.query("SELECT * FROM results").all();

if (rows.length === 0) {
  console.log("No results found in database.");
} else {
  console.log("All mission results:\n");
  for (const row of rows) {
    console.log(
      `${row.leader} | ${row.room} | ${row.member} | ${row.pokemon} | ${row.result}`
    );
  }
}
