const imageModules = import.meta.glob("../assets/images/**/*", {
  eager: true,
  query: "?url",
  import: "default",
});

function resolveAsset(path) {
  if (!path?.startsWith("src/")) return path;
  return imageModules[`../${path.slice(4)}`] || path;
}

// Replace these starter entries with your own project details and links.
// `images` uses { id, src, alt }, while `videos` and `links` use { url, label }.
// `imageLayout` is optional: use image ids (or indexes) grouped into explicit rows.
// `stickers` is optional: [{ src, size, top, right }] where top/right are percentages.
// `current` is optional; `background` is an optional CSS color for the card fill.
const projectData = [
  {
    id: "afmi",
    title: "AFMI 1.0 (Adaptive Fine Motor Interface)",
    category: "Embedded systems",
    year: "Fall 2026",
    description:
      "A real-time controller based on hand kinematics. Data collected from 6 ICM45686 IMUs, streamed via BLE, and parsed by an RNN in under 20ms at 10mA. Full ESD protection, differential routing for data lines, and power analysis. I put a cat there for fun and whimsy. \n\n MCU: MDBT50Q (nRF52840), power management handled through NPM1300",
    tags: ["PCB design", "nRF52840", "ML"],
    images: [
      {"id": "pcb", "src": "src/assets/images/pcb.jpg", "alt": "PCB for design"}, 
      {"id": "render", "src": "src/assets/images/3drendertall.jpg", "alt": "3D render of design"},
      {"id": "pcb_closeup", "src": "src/assets/images/afmipcbcloseup.jpg", "alt": "Close-up of PCB bottom"}
    ],
    imageLayout: [["pcb", "render"], ["pcb_closeup"]],
    stickers: [
      {
        src: "src/assets/images/stickerstar.png",
        size: "100px",
        top: 5,
        left: 10,
      },
      {
        src: "src/assets/images/bangbang.png",
        size: "100px",
        top: 55,
        left: 105,
      },
    ],
    current: true,
    background: "#ffffc1",
    videos: [],
    links: [],
    status: "Prototype",
    accent: "mint",
  },
  {
    id: "theremin-1",
    title: "Analog Theremin (Mark I)",
    category: "Analog electronics",
    year: "Spring 2026",
    subtitle: "a.k.a. \"Squeakatron 3000\"",
    description:
      "A fully analog theremin design based on [Jason's wine box theremin](http://www.thereminworld.com/Article/14695/a-diy-wine-box-theremin), with 160kHz oscillators and extensive stage isolation through JFET buffer stages (not pictured in schematic), twisted pairs, and inductor orientation. Pitch field linearization with 40mH inductor series, custom long-tailed pair VCA and F/V passive circuit (also not in schematic, design went through many last-minute changes...) \n\n Tested by me and my friends, lovingly nicknamed \"Squeakatron\" due to the high-frequency transients",
    tags: ["Analog", "Hi-Freq", "Music"],
    images: [
      {"id": "complete", "src": "src/assets/images/fullbuildtheremin.jpg", "alt": "Full theremin build"}, 
      {"id": "schematic", "src": "src/assets/images/schematictheremin.jpg", "alt": "Schematic for design"}
    ],
    imageLayout: [["complete"], ["schematic"]],
    videos: [],
    links: [],
    status: "Complete",
    accent: "lavender",
  },
  {
    id: "fpga",
    title: "FPGA-Based Pipelined CPU",
    category: "FPGA design",
    year: "Spring 2026",
    description:
      "A four-stage pipelined processor implemented in Verilog and Quartus for Brown's ENGN1640 final project, capable of executing the entire RV32I instruction set. \n\n Achieved maximum clock speed of 320MHz through compiler and critical path optimizations, with 2-bit branch prediction. Pipelined multiply path for additional speed. Simulated in ModelSim, and tested with programs representative of the full instruction space.",
    tags: ["Verilog", "FPGA", "ModelSim"],
    images: [
      {"id": "floorplan", "src": "src/assets/images/floorplancpu.jpg", "alt": "Section of CPU floor plan"}, 
      {"id": "sim", "src": "src/assets/images/modelsim.png", "alt": "ModelSim CPU simulation"}
    ],
    imageLayout: [["floorplan"], ["sim"]],
    videos: [],
    links: [],
    status: "Complete",
    accent: "peach",
  },
  {
    id: "amlnode",
    title: "Research-Grade Low-Power 6 DoF IMU",
    subtitle: "a.k.a. AMLNode",
    category: "Embedded systems",
    year: "Fall 2025 - Current",
    description:
      "An IMU initially based on ESP32 (now moved to Ambiq Apollo4 Blue) designed to collect motion data at 6.4kHz, paired with proprietary filtering and real-time recreation software. Achieved drift numbers 50% lower than competing market products, with 2x higher sampling frequency, at comparable battery life and form factor. Also designed and resin-printed all 20 iterations of the external casing \n\n Primary focus of my work at the Applied Mechanics Laboratory at Brown, alongside Dr. Haneesh Kesari. Also worked on smaller projects at the lab, such as tuning of resonant frequencies on AM tags",
    tags: ["PCB", "Altium", "C++"],
    images: [
      {"id": "pcb", "src": "src/assets/images/amlnodepcb.jpg", "alt": "Complete PCB"}, 
      {"id": "case", "src": "src/assets/images/amlnodecase.jpg", "alt": "Latest iteration of casing"}
    ],
    imageLayout: [["pcb", "case"]],
    videos: [],
    links: [{label: "Lab Website", url: "https://appliedmechanicslab.github.io/"}],
    status: "In Progress",
    accent: "peach",
  },
  {
    id: "brushup",
    title: "Art-Based Real-Time Fighting Game",
    subtitle: "a.k.a. BrushUp",
    category: "Web development",
    year: "Summer 2025 - Fall 2025",
    description:
      "A web-based video game consisting of fights where players draw their character's actions. Combat is executed through a box-overlap system that relies heavily on game theory patterns. \n\n Developed over the course of 6 months, with vast amounts of testing and feedback from digital artists at RISD.",
    tags: ["React", "Supabase", "Real-time software"],
    images: [
      {"id": "match", "src": "src/assets/images/brushupmatch.gif", "alt": "GIF of game match"}, 
      {"id": "stats", "src": "src/assets/images/brushupstats.png", "alt": "Post-match stats page"}
    ],
    imageLayout: [["match"], ["stats"]],
    videos: [],
    links: [{label: "Website (Desktop Only)", url: "https://brushup.akermanmilo.workers.dev/"}],
    status: "Incomplete",
    accent: "peach",
  },
  {
    id: "stm32e4e",
    title: "Ultra-Low-Power STM32 Audio Recording",
    subtitle: "Polar/Panda Bear Biocoustic Collars",
    category: "Embedded systems",
    year: "Summer 2025",
    description:
      "Firmware-based TinyML project for the STM32H7 focused on ultra-low-power edge AI for use in classifying bear vocalizations _in situ_. Board ran a quantized model through the in-built CubeAI framework, with audio data fed through DMA, and achieved simultaneous inference and DSP in under 15mA \n\n Project conducted through the Engineers 4 Exploration program at UC San Diego.",
    tags: ["Firmware", "Edge ML", "STM32H7"],
    images: [
      {"id": "board", "src": "src/assets/images/stm32h7.png", "alt": "STM32H7DISCO with test probes"}
    ],
    imageLayout: [["board"]],
    videos: [],
    links: [
      {label: "Blog Post (External)", url: "https://e4e.ucsd.edu/news-and-updates/acoustic-collar-reu-2025"},
      {label: "GitHub Repo", url: "https://github.com/UCSD-E4E/Acoustic_Collar"}
    ],
    status: "Complete",
    accent: "peach",
  },
  {
    id: "webpsite",
    title: "2000's-Inspired Housing Group Website",
    subtitle: "a.k.a. Webpsite",
    category: "Web development",
    year: "Spring 2026",
    description:
      "Designed a revamped website for my housing group at Brown (King House, or St. Anthony Hall) complete with web buttons, fake ads (by me!), and a secret 3d-rendered writing and poetry repo. This is a silly one. Had a lot of fun!",
    tags: ["React", "Three.js"],
    images: [
      {"id": "home", "src": "src/assets/images/webpsitehome.png", "alt": "Home page"},
      {"id": "secret", "src": "src/assets/images/webpsitesecret.png", "alt": "Secret page"}
    ],
    imageLayout: [["home"], ["secret"]],
    videos: [],
    links: [
      {label: "Webpsite Link", url: "https://miloakerman.github.io/Webpsite"}
    ],
    status: "Complete",
    accent: "peach",
  },
  {
    id: "bcm",
    title: "Brown Course Manager",
    category: "Software",
    year: "Fall 2025",
    description:
      "A CLI app to organize courses at Brown University and check for availability on a per-semester basis, useful for planning a semester with a list of courses you are interested in taking. Fully built in Javascript.",
    tags: ["CLI"],
    images: [],
    imageLayout: [],
    videos: [],
    links: [
      {label: "GitHub Repo", url: "https://github.com/MiloAkerman/BrownCourseManager"}
    ],
    status: "Complete",
    accent: "peach",
  },
  {
    id: "flashlight",
    title: "3000 Lumen 300 RPM Rotating Flashlight",
    subtitle: "a.k.a. Charles",
    category: "Miscellaneous",
    year: "Summer 2026",
    description:
      "An RGB flashlight assembly attached to an H-bridge controlled stepper motor and a 3D printer roller bearing, controlled by an Arduino Uno. I am not entirely sure why I made this, but it was very fun. \n\n It took 36 tries to 3D print the bearing, initially beginning with a ball bearing and transitioning to rollers for better print support. Above is shown my friend wielding this flashlight in a threatening manner, which is the correct form.",
    tags: ["3D Printing", "C++"],
    images: [
      {"id": "assembly", "src": "src/assets/images/flashlightview.jpg", "alt": "Completed assembly"},
      {"id": "wield", "src": "src/assets/images/flashlightwield.jpg", "alt": "My friend wielding it"},
      {"id": "bearings", "src": "src/assets/images/flashlightbearings.jpg", "alt": "3D printed PLA bearings"}
    ],
    imageLayout: [["assembly"], ["wield"], ["bearings"]],
    videos: [],
    links: [],
    status: "Complete",
    accent: "peach",
  },
];

export const projects = projectData.map((project) => ({
  ...project,
  images: project.images?.map((image) => ({
    ...image,
    src: resolveAsset(image.src),
  })),
  stickers: project.stickers?.map((sticker) => ({
    ...sticker,
    src: resolveAsset(sticker.src),
  })),
}));

