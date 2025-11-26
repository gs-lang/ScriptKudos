import PDFDocument from "pdfkit";
import { objectStorageClient } from "./objectStorage";
import { db } from "./db";
import { users, scripts } from "@shared/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import { setObjectAclPolicy } from "./objectAcl";

const SEED_USER_ID = "seed-scriptkudos-user";

interface PublicDomainScript {
  title: string;
  genre: string;
  logline: string;
  year: number;
  writer: string;
  pages: string[];
}

const publicDomainScripts: PublicDomainScript[] = [
  {
    title: "His Girl Friday",
    genre: "Romantic Comedy",
    logline: "A newspaper editor schemes to win back his ex-wife and star reporter by dangling a sensational story in front of her on the eve of her remarriage.",
    year: 1940,
    writer: "Charles Lederer",
    pages: [
      `FADE IN:

INT. MORNING POST - CITY ROOM - DAY

The newsroom buzzes with activity. REPORTERS work at 
their desks, COPY BOYS rush about.

WALTER BURNS, 40s, handsome and utterly ruthless, sits 
at the city editor's desk, feet up, reading a newspaper.

His secretary, DUFFY, approaches.

                    DUFFY
          Mr. Burns, your ex-wife is here.

                    WALTER
          Hildy? Send her in. And Duffy—
          cancel my lunch.

HILDY JOHNSON enters. She's beautiful, smart, and 
dressed for a different life than newspapers.

                    HILDY
          Hello, Walter.

                    WALTER
          Hildy! You look wonderful.
              (standing)
          Sit down, sit down.

                    HILDY
          I can only stay a minute. I came
          to tell you something.`,
      `                    WALTER
          Don't tell me you're getting
          married again.

                    HILDY
          That's exactly what I came to
          tell you.

Walter's face falls for just a moment, then he recovers.

                    WALTER
          Who's the lucky man? Another
          newspaper man?

                    HILDY
          No. He's in insurance. His name
          is Bruce Baldwin.

                    WALTER
          Insurance. That's nice. Steady.
          Safe.
              (beat)
          Boring.

                    HILDY
          It's what I want, Walter. A home.
          Children. A husband who comes
          home for dinner.

                    WALTER
          You'll be bored in a week.

                    HILDY
          I won't. I'm through with
          newspapers. Through with you.`,
    ],
  },
  {
    title: "Night of the Living Dead",
    genre: "Horror",
    logline: "A group of strangers trapped in a farmhouse must survive the night as the dead rise from their graves to feast on the living.",
    year: 1968,
    writer: "George A. Romero & John Russo",
    pages: [
      `FADE IN:

EXT. CEMETERY - DAY

A winding road through rolling Pennsylvania hills. A 
single car drives toward a distant cemetery.

                    JOHNNY (V.O.)
          We drove three hundred miles for
          this?

INT. CAR - CONTINUOUS

JOHNNY, 20s, drives. His sister BARBARA, also 20s, sits 
passenger, holding a wreath.

                    BARBARA
          We come every year, Johnny. Mother
          insisted.

                    JOHNNY
          Mother isn't here.

                    BARBARA
          Which is why we're doing it for her.

EXT. CEMETERY - CONTINUOUS

The car pulls to a stop. Johnny and Barbara get out. 
The cemetery is isolated, quiet. Too quiet.

                    JOHNNY
          There's no one here.

                    BARBARA
          There's Father's grave.`,
      `They walk among the headstones. Barbara places the 
wreath at their father's grave and kneels to pray.

Johnny paces, restless, lighting a cigarette.

                    JOHNNY
          Remember when we were kids and I
          used to scare you here?

                    BARBARA
          Johnny, stop it.

                    JOHNNY
              (creepy voice)
          They're coming to get you, Barbara.

                    BARBARA
          Stop it! You're being childish.

A FIGURE shambles toward them from across the cemetery. 
His movements are wrong. Unnatural.

                    JOHNNY
          Look, there's one of them now.

The figure gets closer. His face is pale, his eyes dead. 
He reaches for Barbara.

                    BARBARA
          Johnny!

The figure ATTACKS. Barbara SCREAMS.

                                        CUT TO:`,
    ],
  },
  {
    title: "Charade",
    genre: "Romantic Thriller",
    logline: "A newly widowed woman is pursued by several men who want the fortune her late husband stole, with only a mysterious stranger to help her—but can she trust him?",
    year: 1963,
    writer: "Peter Stone",
    pages: [
      `FADE IN:

EXT. FRENCH ALPS - SKI RESORT - DAY

Snow-covered peaks. A exclusive resort. REGGIE LAMPERT, 
30s, elegant even in ski clothes, sits at an outdoor 
café, her expression troubled.

A HANDSOME MAN, 40s, approaches and sits uninvited.

                    PETER
          Do you know what's wrong with you?

                    REGGIE
          I beg your pardon?

                    PETER
          You're too nice. Anyone can see
          you're unhappy, and unhappy people
          usually take it out on others.
          You don't.

                    REGGIE
          I don't know you.

                    PETER
          The name's Peter Joshua.

                    REGGIE
          Well, Mr. Joshua, I don't normally
          discuss my troubles with strangers.

                    PETER
          Then let's not be strangers.`,
      `                    REGGIE
          I'm married.

                    PETER
          I noticed the ring. It doesn't
          suit you.

                    REGGIE
              (standing)
          Goodbye, Mr. Joshua.

                    PETER
          Until tomorrow, Mrs...?

                    REGGIE
          Lampert. Reggie Lampert.

She walks away. Peter watches her go, a slight smile 
playing on his lips.

                                        CUT TO:

INT. REGGIE'S PARIS APARTMENT - NIGHT

Reggie enters to find her apartment ransacked. Police 
everywhere. An INSPECTOR approaches.

                    INSPECTOR
          Mrs. Lampert? I'm afraid I have
          some bad news. Your husband is
          dead.

                    REGGIE
          Dead?

                    INSPECTOR
          Murdered. Thrown from a train.`,
    ],
  },
  {
    title: "The Little Shop of Horrors",
    genre: "Horror Comedy",
    logline: "A clumsy florist's assistant discovers that the exotic plant he's been nurturing feeds on human blood—and it's getting hungrier.",
    year: 1960,
    writer: "Charles B. Griffith",
    pages: [
      `FADE IN:

EXT. SKID ROW FLORIST SHOP - DAY

A decrepit little flower shop squeezed between a 
Chinese restaurant and a bar. The sign reads: 
"MUSHNIK'S FLOWERS"

INT. MUSHNIK'S FLOWER SHOP - CONTINUOUS

The shop is struggling. Wilted flowers. Empty register. 
GRAVIS MUSHNIK, 60s, old world, stares at the empty 
street.

SEYMOUR KRELBORN, 20s, painfully awkward, waters dead 
plants.

                    MUSHNIK
          I'm ruined. Finished. Kaput.

                    SEYMOUR
          Maybe things will pick up, Mr.
          Mushnik.

                    MUSHNIK
          Pick up? PICK UP? In twenty years,
          nothing picks up on Skid Row!

AUDREY, 20s, pretty but timid, enters from the back.

                    AUDREY
          Seymour, what's that strange plant
          you've been growing?`,
      `                    SEYMOUR
          Oh, that's just something I bought
          from a Chinese flower shop during
          the eclipse. I call it Audrey Two.

                    AUDREY
              (flattered)
          You named it after me?

                    SEYMOUR
          Well, sure.

Mushnik perks up.

                    MUSHNIK
          Wait. People might come to see an
          unusual plant. Put it in the
          window!

Seymour retrieves a STRANGE PLANT from the back. It's 
unusual—almost alien—with a large pod-like head.

                    AUDREY
          It's... different.

                    SEYMOUR
          I can't figure out what it needs.
          I've tried everything.
              (accidentally cuts finger)
          Ow!

A drop of blood falls on the plant. The pod MOVES.

                    SEYMOUR (CONT'D)
          Did you see that?`,
    ],
  },
  {
    title: "Suddenly",
    genre: "Thriller",
    logline: "Three assassins take a family hostage in their home overlooking a train station, planning to kill the President of the United States when his train arrives.",
    year: 1954,
    writer: "Richard Sale",
    pages: [
      `FADE IN:

EXT. SUDDENLY, CALIFORNIA - DAY

A small, quiet town. American flags flutter. A banner 
reads: "WELCOME MR. PRESIDENT"

INT. SHERIFF'S OFFICE - CONTINUOUS

SHERIFF TOD SHAW, 40s, decent and capable, reviews 
security plans with FEDERAL AGENT DAN CARNEY.

                    CARNEY
          The President's train arrives at
          five. We need every vantage point
          covered.

                    SHAW
          This is Suddenly, Agent Carney.
          Nothing ever happens here.

                    CARNEY
          That's what they said about Dallas.
          I want the Benson house checked.
          It overlooks the station.

                    SHAW
          The Bensons are good people. Pop
          Benson, his daughter-in-law Ellen,
          her boy Pidge.

                    CARNEY
          Check it anyway.`,
      `EXT. BENSON HOUSE - LATER

A modest home on a hill. Perfect view of the train 
station below.

A BLACK CAR pulls up. Three MEN get out. Their leader 
is JOHN BARON, 40s, cold eyes, military bearing.

                    BARON
          This is perfect.

                    BENNY
          What do we do about the people
          inside?

                    BARON
          We make them comfortable. Very
          comfortable.

INT. BENSON HOUSE - CONTINUOUS

POP BENSON, 70s, opens the door.

                    BARON
          Mr. Benson? FBI. We need to use
          your home for security purposes.

                    POP
          Of course, come in, come in.

Baron enters, followed by his men. He surveys the room, 
then the VIEW of the station.

                    BARON
          Perfect.
              (turns, pulls gun)
          Now, everyone sit down.`,
    ],
  },
];

function parseObjectPath(path: string): { bucketName: string; objectName: string } {
  if (!path.startsWith("/")) {
    path = `/${path}`;
  }
  const pathParts = path.split("/");
  if (pathParts.length < 3) {
    throw new Error("Invalid path: must contain at least a bucket name");
  }
  const bucketName = pathParts[1];
  const objectName = pathParts.slice(2).join("/");
  return { bucketName, objectName };
}

async function generateScreenplayPDF(script: PublicDomainScript): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "LETTER",
      margins: { top: 72, bottom: 72, left: 108, right: 72 },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.font("Courier");
    doc.fontSize(12);
    doc.text(script.title.toUpperCase(), { align: "center" });
    doc.moveDown(2);
    doc.text(`Written by`, { align: "center" });
    doc.moveDown(0.5);
    doc.text(script.writer, { align: "center" });
    doc.moveDown(4);
    doc.fontSize(10);
    doc.text(`Based on the ${script.year} public domain film`, { align: "center" });
    doc.moveDown(2);
    doc.text(`Genre: ${script.genre}`, { align: "center" });
    doc.moveDown(2);
    doc.fontSize(10);
    doc.text(script.logline, { align: "center", width: 400 });

    for (const pageContent of script.pages) {
      doc.addPage();
      doc.fontSize(12);
      doc.font("Courier");
      
      const lines = pageContent.split("\n");
      for (const line of lines) {
        if (line.match(/^\s{20,}[A-Z]/)) {
          doc.text(line, { align: "left" });
        } else if (line.match(/^\s{10,}\(/)) {
          doc.text(line, { align: "left" });
        } else {
          doc.text(line, { align: "left" });
        }
      }
    }

    doc.end();
  });
}

async function uploadPDFToStorage(pdfBuffer: Buffer, filename: string): Promise<string> {
  const privateObjectDir = process.env.PRIVATE_OBJECT_DIR;
  if (!privateObjectDir) {
    throw new Error("PRIVATE_OBJECT_DIR not set");
  }

  const objectId = randomUUID();
  const fullPath = `${privateObjectDir}/uploads/${objectId}`;
  const { bucketName, objectName } = parseObjectPath(fullPath);

  const bucket = objectStorageClient.bucket(bucketName);
  const file = bucket.file(objectName);

  await file.save(pdfBuffer, {
    contentType: "application/pdf",
    metadata: {
      originalName: filename,
    },
  });

  await setObjectAclPolicy(file, {
    owner: SEED_USER_ID,
    visibility: "private",
  });

  return `/objects/uploads/${objectId}`;
}

export async function seedPublicDomainScripts() {
  try {
    console.log("Starting public domain script seeding...");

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
      console.log(`Deleting ${existingSeeds.length} existing seed scripts...`);
      await db.delete(scripts).where(eq(scripts.isSeed, 1));
    }

    for (const script of publicDomainScripts) {
      console.log(`Generating PDF for: ${script.title}...`);
      const pdfBuffer = await generateScreenplayPDF(script);
      
      console.log(`Uploading ${script.title} to storage...`);
      const filePath = await uploadPDFToStorage(
        pdfBuffer,
        `${script.title.toLowerCase().replace(/\s+/g, "-")}.pdf`
      );

      await db.insert(scripts).values({
        userId: SEED_USER_ID,
        title: script.title,
        genre: script.genre,
        logline: script.logline,
        filePath: filePath,
        status: "active",
        isSeed: 1,
        totalKudosReceived: Math.floor(Math.random() * 50) + 10,
        readCount: 0,
      });

      console.log(`Created seed script: ${script.title}`);
    }

    console.log("Public domain script seeding completed!");
  } catch (error) {
    console.error("Error seeding public domain scripts:", error);
    throw error;
  }
}
