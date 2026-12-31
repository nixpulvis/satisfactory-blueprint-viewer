import {
  ArrayProperty,
  BlueprintReader,
  ConveyorSpecialProperties,
  EmptySpecialProperties,
  FPropertyTagNode,
  SaveComponent,
  SaveEntity,
  SetProperty,
  TOCBlob,
} from "@etothepii/satisfactory-file-parser";

/**
 * Reads the buildings and connectors of a blueprint. The file has the length of each one, and this reader never goes past it.
 *
 * The parser expects four more bytes after each belt and lift. Some files of game version 1.1 do not have them. The parser then loses its
 * place, takes the wrong bytes for a length, and can ask for all the memory of the browser.
 */
export class ObjectReader extends BlueprintReader {
  constructor(file: ArrayBufferLike) {
    super(file);
    // Pass over a part that the parser does not know, such as a setting of a mod.
    this.context.throwErrors = false;
  }

  /** The objects of the file. Call it after inflateChunks. */
  readObjects(): (SaveEntity | SaveComponent)[] {
    const objects: (SaveEntity | SaveComponent)[] = [];
    this.readInt32(); // The length of the list of names.
    TOCBlob.Read(this, objects);
    this.readInt32(); // The length of the list of contents.
    const count = this.readInt32();
    if (count !== objects.length) throw new RangeError("The lists of names and contents have different lengths.");
    for (const object of objects) this.readContent(object);
    return objects;
  }

  /** Read the content of one object. A read after its end throws an error, and the parser then keeps what it has of the object. */
  private readContent(object: SaveEntity | SaveComponent) {
    const length = this.readInt32(),
      end = this.currentByte + length,
      whole = this.bufferView;
    if (length <= 0 || end > whole.byteLength) throw new RangeError("The length of an object is wrong.");
    this.bufferView = new DataView(this.fileBuffer, 0, end);
    try {
      if (object instanceof SaveEntity) SaveEntity.ParseData(object, length, this, object.typePath);
      else SaveComponent.ParseData(object, length, this, object.typePath);
    } finally {
      this.bufferView = whole;
    }
    this.currentByte = end;
  }

  /** The parser makes room for all the bytes before it reads the first one. */
  override readBytes(count: number) {
    this.checkRoom(count);
    return super.readBytes(count);
  }

  override readString() {
    const length = this.bufferView.getInt32(this.currentByte, true);
    // A length below zero is for a text with two bytes in each character.
    this.checkRoom(4 + (length < 0 ? -2 * length : length));
    return super.readString();
  }

  /** If the reader is at the end of the content of the object. */
  get done() {
    return this.currentByte === this.bufferView.byteLength;
  }

  /** Check the length of a list that comes `after` this many bytes. Each entry of a list takes one byte or more. */
  checkList(after: number) {
    this.checkRoom(4 + after + this.bufferView.getInt32(this.currentByte + after, true));
  }

  private checkRoom(bytes: number) {
    if (bytes < 0 || bytes > this.bufferView.byteLength - this.currentByte) throw new RangeError("A length in the file is wrong.");
  }
}

// The parser also makes room for a whole list before it reads the first entry, and it has no setting for that. Thus check the length first.
const { Parse: parseArray } = ArrayProperty,
  { Parse: parseSet } = SetProperty,
  { read: readTagNode } = FPropertyTagNode;
Object.assign(ArrayProperty, {
  Parse(...args: Parameters<typeof parseArray>) {
    if (args[0] instanceof ObjectReader) args[0].checkList(0);
    parseArray(...args);
  },
});
Object.assign(SetProperty, {
  Parse(...args: Parameters<typeof parseSet>) {
    // A set starts with the number of entries to remove.
    if (args[0] instanceof ObjectReader) args[0].checkList(4);
    parseSet(...args);
  },
});
// A belt or a lift without its last four bytes has nothing more to read.
const { Parse: parseConveyor } = ConveyorSpecialProperties;
Object.assign(ConveyorSpecialProperties, {
  Parse(...args: Parameters<typeof parseConveyor>) {
    const [reader] = args;
    return reader instanceof ObjectReader && reader.done ? EmptySpecialProperties.Parse(reader) : parseConveyor(...args);
  },
});
Object.assign(FPropertyTagNode, {
  read(...args: Parameters<typeof readTagNode>) {
    const [reader] = args;
    if (reader instanceof ObjectReader) {
      const start = reader.getBufferPosition();
      reader.readString();
      reader.checkList(0);
      reader.jumpTo(start);
    }
    return readTagNode(...args);
  },
});
