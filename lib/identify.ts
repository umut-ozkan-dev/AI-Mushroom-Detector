import type { Match } from "@/lib/types";

/**
 * Stand-in for the future FastAPI `POST /identify` call.
 * The same file bytes always return the same match.
 */
const IDENTIFY_DELAY_MS = 700;

const SPECIES: Omit<Match, "similarity">[] = [
  {
    scientificName: "Amanita muscaria",
    commonName: "Fly agaric",
    summary:
      "A stout mushroom with a scarlet to orange cap often dotted with white warts, white gills, and a skirt-like ring on the stem. It grows on the ground near birch, pine, and spruce.",
  },
  {
    scientificName: "Boletus edulis",
    commonName: "Porcini",
    summary:
      "A thick-stemmed mushroom with a brown, bun-shaped cap and a pale sponge of pores under the cap instead of gills. The upper stem often shows a fine net. It grows on the ground in conifer and mixed woods.",
  },
  {
    scientificName: "Cantharellus cibarius",
    commonName: "Golden chanterelle",
    summary:
      "A yellow-orange mushroom with a wavy cap edge and blunt ridges that run down the stem, rather than thin, separate gills. It grows on the ground in mossy woodland.",
  },
  {
    scientificName: "Coprinus comatus",
    commonName: "Shaggy mane",
    summary:
      "A tall white mushroom whose cylindrical cap is covered in shaggy scales. The gills start pale and turn dark and inky with age. It often stands in grass, lawns, and disturbed soil.",
  },
  {
    scientificName: "Armillaria mellea",
    commonName: "Honey mushroom",
    summary:
      "Honey-brown caps, usually growing in a cluster, with pale gills and a ring on the stem. It appears on or beside wood, including stumps and buried roots.",
  },
  {
    scientificName: "Laetiporus sulphureus",
    commonName: "Chicken of the woods",
    summary:
      "Bright yellow to orange brackets stacked in shelves, with a pale pore surface underneath. It grows on the trunks of living or dead hardwood trees.",
  },
];

const EXAMPLE_SPECIES: Record<string, string> = {
  "bolete.jpg": "Boletus edulis",
  "chanterelle.jpg": "Cantharellus cibarius",
  "shaggy-mane.jpg": "Coprinus comatus",
};

function fnv1a(bytes: Uint8Array): number {
  let hash = 2166136261;
  for (let i = 0; i < bytes.length; i += 1) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export async function identifyImage(file: Blob): Promise<Match> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const hash = fnv1a(bytes);
  const exampleName = file instanceof File ? EXAMPLE_SPECIES[file.name] : undefined;
  const species =
    SPECIES.find((item) => item.scientificName === exampleName) ??
    SPECIES[hash % SPECIES.length];
  const similarity = Math.round((0.64 + ((hash >>> 8) % 31) / 100) * 100) / 100;

  await new Promise((resolve) => {
    setTimeout(resolve, IDENTIFY_DELAY_MS);
  });

  return { ...species, similarity };
}
