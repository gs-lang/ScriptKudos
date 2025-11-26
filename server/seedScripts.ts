import { db } from "./db";
import { users, scripts } from "@shared/schema";
import { eq } from "drizzle-orm";

const SEED_USER_ID = "seed-scriptkudos-user";

const sampleScripts = [
  {
    title: "The Last Sunset",
    genre: "Drama",
    logline: "A retired firefighter returns to his hometown to reconcile with his estranged daughter, only to find the community facing a devastating wildfire that threatens everything they've rebuilt.",
    filePath: "/sample-scripts/last-sunset.pdf",
  },
  {
    title: "Midnight Express to Nowhere",
    genre: "Thriller",
    logline: "A journalist investigating a series of disappearances aboard a cross-country train realizes she's trapped with the killer when the train makes an unscheduled stop in the middle of the desert.",
    filePath: "/sample-scripts/midnight-express.pdf",
  },
  {
    title: "Love in the Algorithm",
    genre: "Romantic Comedy",
    logline: "Two rival AI researchers at a dating app company accidentally match with each other using their own competing algorithms, forcing them to question everything they thought they knew about love.",
    filePath: "/sample-scripts/love-algorithm.pdf",
  },
  {
    title: "The Quantum Heist",
    genre: "Sci-Fi",
    logline: "A team of criminals uses experimental quantum technology to rob the same bank in multiple parallel universes simultaneously, but when the timelines start collapsing, they must work together across realities to survive.",
    filePath: "/sample-scripts/quantum-heist.pdf",
  },
  {
    title: "Grandmother's Secret Recipe",
    genre: "Comedy",
    logline: "When three siblings discover their late grandmother's restaurant has been serving her 'secret recipe' that's actually store-bought sauce, they must keep the charade going while a famous food critic visits.",
    filePath: "/sample-scripts/grandmas-recipe.pdf",
  },
  {
    title: "Shadows of the Deep",
    genre: "Horror",
    logline: "A marine biologist studying an unexplored underwater cave system discovers an ancient creature that has been collecting human artifacts—and humans—for centuries.",
    filePath: "/sample-scripts/shadows-deep.pdf",
  },
  {
    title: "The Art of Letting Go",
    genre: "Drama",
    logline: "A world-renowned pianist diagnosed with early-onset Alzheimer's must decide whether to perform one final concert or spend her remaining lucid moments with the family she neglected.",
    filePath: "/sample-scripts/art-letting-go.pdf",
  },
  {
    title: "Asteroid City Blues",
    genre: "Sci-Fi",
    logline: "In a mining colony on an asteroid, a jazz musician discovers that the company's new drilling project is about to unleash something that's been dormant in the rock for millions of years.",
    filePath: "/sample-scripts/asteroid-blues.pdf",
  },
];

export async function seedScripts() {
  try {
    const existingSeedUser = await db
      .select()
      .from(users)
      .where(eq(users.id, SEED_USER_ID));

    if (existingSeedUser.length === 0) {
      await db.insert(users).values({
        id: SEED_USER_ID,
        email: "seeds@scriptkudos.com",
        passwordHash: "SEED_USER_NO_LOGIN",
        firstName: "ScriptKudos",
        lastName: "Library",
      });
      console.log("Created seed user");
    }

    const existingSeeds = await db
      .select()
      .from(scripts)
      .where(eq(scripts.isSeed, 1));

    if (existingSeeds.length > 0) {
      console.log(`Seed scripts already exist (${existingSeeds.length} found). Skipping seeding.`);
      return;
    }

    for (const script of sampleScripts) {
      await db.insert(scripts).values({
        userId: SEED_USER_ID,
        title: script.title,
        genre: script.genre,
        logline: script.logline,
        filePath: script.filePath,
        status: "active",
        isSeed: 1,
        totalKudosReceived: Math.floor(Math.random() * 50) + 10,
        readCount: 0,
      });
      console.log(`Created seed script: ${script.title}`);
    }

    console.log("Seed scripts created successfully!");
  } catch (error) {
    console.error("Error seeding scripts:", error);
    throw error;
  }
}
