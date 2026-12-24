// The server's pure functions only need ids that print as text.
class ObjectId {
  constructor(private readonly value: unknown) {}
  toString() {
    return String(this.value);
  }
  toJSON() {
    return String(this.value);
  }
}

export const Types = { ObjectId };
export default { Types };
