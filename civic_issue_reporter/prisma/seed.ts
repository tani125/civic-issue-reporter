import { PrismaClient } from '@prisma/client';
import { PriorityLevel, Department } from '@prisma/client';

const prisma = new PrismaClient();

const issueCategories = [
  {
    name: "broken_infrastructure",
    nameEn: "Broken Infrastructure",
    nameHi: "टूटी बुनियादी ढांचा",
    description: "Bridges with cracks, cracked uneven roads, etc.",
    icon: "construction",
    priority: PriorityLevel.HIGH,
    department: Department.PUBLIC_WORKS
  },
  {
    name: "unmarked_speed_breakers",
    nameEn: "Unmarked Speed Breakers",
    nameHi: "अनमार्कित स्पीड ब्रेकर",
    description: "Speed breakers without proper markings or absence of dividers",
    icon: "alert-triangle",
    priority: PriorityLevel.HIGH,
    department: Department.PUBLIC_WORKS
  },
  {
    name: "potholes",
    nameEn: "Potholes",
    nameHi: "गड्ढे",
    description: "Road potholes and damaged pavement",
    icon: "circle",
    priority: PriorityLevel.MEDIUM,
    department: Department.PUBLIC_WORKS
  },
  {
    name: "open_manholes",
    nameEn: "Open Manholes",
    nameHi: "खुले मैनहोल",
    description: "Uncovered or open manholes",
    icon: "circle-off",
    priority: PriorityLevel.CRITICAL,
    department: Department.PUBLIC_WORKS
  },
  {
    name: "electricity_issues",
    nameEn: "Electricity Issues",
    nameHi: "बिजली समस्याएं",
    description: "Power outages, broken wires, faulty poles",
    icon: "zap",
    priority: PriorityLevel.HIGH,
    department: Department.ELECTRICITY
  },
  {
    name: "sewage_overflow",
    nameEn: "Sewage/Trash Overflow",
    nameHi: "सीवरेज/कचरा ओवरफ्लो",
    description: "Overflowing sewage systems or trash cans",
    icon: "droplets",
    priority: PriorityLevel.MEDIUM,
    department: Department.SANITATION
  },
  {
    name: "stray_animals",
    nameEn: "Stray Animals",
    nameHi: "आवारा जानवर",
    description: "Bunch of stray animals in one place",
    icon: "dog",
    priority: PriorityLevel.LOW,
    department: Department.HEALTH
  },
  {
    name: "fallen_trees",
    nameEn: "Fallen Trees",
    nameHi: "गिरे हुए पेड़",
    description: "Trees that have fallen and blocking roads",
    icon: "tree-pine",
    priority: PriorityLevel.MEDIUM,
    department: Department.PUBLIC_WORKS
  },
  {
    name: "fumigation_required",
    nameEn: "Fumigation Required",
    nameHi: "फ्यूमीगेशन आवश्यक",
    description: "Areas requiring fumigation for mosquitoes and pests",
    icon: "spray-can",
    priority: PriorityLevel.MEDIUM,
    department: Department.HEALTH
  },
  {
    name: "public_transportation",
    nameEn: "Public Transportation",
    nameHi: "सार्वजनिक परिवहन",
    description: "Issues with buses, trains, or other public transport",
    icon: "bus",
    priority: PriorityLevel.MEDIUM,
    department: Department.TRANSPORTATION
  },
  {
    name: "public_toilets",
    nameEn: "Public Toilets",
    nameHi: "सार्वजनिक शौचालय",
    description: "Cleanliness and maintenance issues with public toilets",
    icon: "toilet",
    priority: PriorityLevel.MEDIUM,
    department: Department.SANITATION
  },
  {
    name: "piled_leaves",
    nameEn: "Piled Leaves",
    nameHi: "जमा हुई पत्तियां",
    description: "Piled up leaves on roads/footpaths",
    icon: "leaf",
    priority: PriorityLevel.LOW,
    department: Department.SANITATION
  },
  {
    name: "water_contamination",
    nameEn: "Water Contamination",
    nameHi: "जल प्रदूषण",
    description: "Water contamination related issues",
    icon: "droplet",
    priority: PriorityLevel.CRITICAL,
    department: Department.WATER_SUPPLY
  },
  {
    name: "hawkers",
    nameEn: "Hawkers Issues",
    nameHi: "फेरीवालों की समस्याएं",
    description: "Hawkers establishment related issues",
    icon: "store",
    priority: PriorityLevel.LOW,
    department: Department.GENERAL
  },
  {
    name: "other",
    nameEn: "Other Issues",
    nameHi: "अन्य समस्याएं",
    description: "Any other civic issues not listed above",
    icon: "more-horizontal",
    priority: PriorityLevel.MEDIUM,
    department: Department.GENERAL
  }
];

async function main() {
  console.log('Seeding database with issue categories...');
  
  for (const category of issueCategories) {
    await prisma.issueCategory.upsert({
      where: { id: category.name },
      update: {
        ...category,
        id: category.name
      },
      create: {
        ...category,
        id: category.name
      },
    });
  }
  
  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });