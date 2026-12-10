/**
 * Registry of the site's original renders (tools/renders). Every image is an
 * offline three.js render made for this project — no stock photography.
 * `src` is the base path; files are `${src}-${w}.avif|webp`.
 */
export type ImageAsset = {
  src: string;
  widths: number[];
  width: number;
  height: number;
  alt: string;
};

const wide = [640, 1024, 1600, 2400];
const tall = [480, 800, 1200, 1600];

export const images = {
  aisle: { src: '/images/intro/aisle', widths: tall, width: 1600, height: 2000, alt: 'Rendered view down a data-centre aisle lined with server cabinets, with an orange guide light along the floor.' },
  terrain: { src: '/images/intro/terrain', widths: wide, width: 2400, height: 1600, alt: 'Rendered terrain of data columns of varying height, crossed by an orange band of highlighted values.' },
  network: { src: '/images/intro/network', widths: tall, width: 1600, height: 1600, alt: 'Rendered network of connected nodes in depth, with a few orange signals travelling between them.' },
  code: { src: '/images/capabilities/code', widths: wide, width: 2400, height: 1030, alt: 'Rendered landscape of source-code lines on stacked interface layers, with an orange cursor on one line.' },
  storage: { src: '/images/capabilities/storage', widths: wide, width: 2400, height: 1350, alt: 'Rendered close view of storage arrays: rows of drive bays with status lights, one glowing orange.' },
  hardware: { src: '/images/capabilities/hardware', widths: tall, width: 1600, height: 2000, alt: 'Rendered close view of rack-mounted network switches with patch cables plugged into their ports.' },
  lab: { src: '/images/capabilities/lab', widths: wide, width: 2400, height: 1600, alt: 'Rendered computer lab: rows of desks with screens showing code and charts, one screen highlighted in orange.' },
  ops: { src: '/images/verticals/ops', widths: wide, width: 2400, height: 1600, alt: 'Rendered operations centre: a wall of dashboard screens above rows of workstations.' },
  meeting: { src: '/images/verticals/meeting', widths: tall, width: 1600, height: 2000, alt: 'Rendered room with two armchairs set for a conversation, daylight falling across the floor.' },
  workstation: { src: '/images/verticals/workstation', widths: wide, width: 2400, height: 1600, alt: 'Rendered technical workstation: a monitor showing code, keyboard and a notebook.' },
} satisfies Record<string, ImageAsset>;

export type ImageKey = keyof typeof images;
