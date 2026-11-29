import performative from "../assets/images/about/sunspot.png";
import drawing from "../assets/images/about/drawing.jpg";
import keyboard from "../assets/images/about/keyboard.jpg";

export const about = {
  blurb:
    "Hi! I'm Milo. I am pursuing a Computer Engineering degree at Brown, with a focus on embedded systems and edge ML.\n\nOn my free time, I like building analog instruments, robots, and web-based videogames. I'm looking to expand into guitar pedalbuilding and improve my lutherie with cool and strange sounds.",
  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/milo-akerman/" },
    { label: "GitHub", url: "https://github.com/MiloAkerman" },
    { label: "Email", url: "mailto:akermanmilo@gmail.com" },
  ],
  images: [
    { src: performative, alt: "Me, on the street!" },
    { src: drawing, alt: "Sketch I made of Sayles Hall" },
    { src: keyboard, alt: "Me playing keyboard at a show" },
  ],
};
