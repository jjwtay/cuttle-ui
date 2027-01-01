/** A small map. What is higher in the tree is drawn over what is lower. */
const PIN = 4;

const leavesOf = (list) =>
  list.filter(Boolean).flatMap((node) => (node.children ? leavesOf(node.children) : [node]));

export class PlacesMap {
  #canvas;
  #shown = [];
  #current;

  constructor(canvas, pressed) {
    this.#canvas = canvas;
    new ResizeObserver(() => this.#paint()).observe(canvas);
    canvas.addEventListener("click", ({ offsetX, offsetY }) => {
      const { clientWidth: width, clientHeight: height } = canvas;
      // The first one is on top.
      const found = this.#shown.find(({ x, y, r }) => {
        const far = Math.hypot(x * width - offsetX, y * height - offsetY);
        return far <= (r ? r * height : PIN);
      });
      if (found) pressed(found.id);
    });
  }
  draw(data, isChecked, current) {
    this.#shown = leavesOf(data).filter(({ id }) => isChecked(id));
    this.#current = current;
    this.#paint();
  }
  #paint() {
    const canvas = this.#canvas;
    const { clientWidth: width, clientHeight: height } = canvas;
    const scale = devicePixelRatio;
    Object.assign(canvas, { width: width * scale, height: height * scale });
    const pen = canvas.getContext("2d");
    pen.scale(scale, scale);
    pen.font = "600 13px system-ui, sans-serif";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    const circle = ({ x, y, r }, extra = 0) => {
      pen.beginPath();
      pen.arc(x * width, y * height, (r ? r * height : PIN) + extra, 0, Math.PI * 2);
    };
    for (const one of this.#shown.toReversed()) {
      circle(one);
      pen.fillStyle = one.color;
      pen.fill();
      pen.strokeStyle = "#ffffff";
      pen.lineWidth = one.r ? 2 : 1;
      pen.stroke();
      if (!one.r) continue;
      pen.fillStyle = "#111827";
      pen.fillText(one.name, one.x * width, one.y * height);
    }
    const current = this.#shown.find(({ id }) => id === this.#current);
    if (!current) return;
    for (const [color, line] of [
      ["#ffffff", 7],
      ["#111827", 3],
    ]) {
      circle(current, 5);
      pen.strokeStyle = color;
      pen.lineWidth = line;
      pen.stroke();
    }
  }
}
