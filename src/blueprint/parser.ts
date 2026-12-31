// The parts of the file parser that the library uses. Each one comes from its own file in the package, and not from the index.
// The index also loads the stream reader of saves, which asks Node for "stream/web". A bundler for the browser warns about that and
// gives it an empty module. The library never reads a save as a stream, thus it does not load that reader.
export { BlueprintConfig } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/blueprint/blueprint-config.js";
export { BlueprintHeader } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/blueprint/blueprint-header.js";
export { BlueprintConfigReader, BlueprintReader } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/blueprint/blueprint-reader.js";
export { BlueprintWriter } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/blueprint/blueprint-writer.js";
export { HierarchyVersion } from "@etothepii/satisfactory-file-parser/build/parser/context/hierarchical-version-context.js";
export { Parser } from "@etothepii/satisfactory-file-parser/build/parser/parser.js";
export { SatisfactorySaveHeader } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/save/satisfactory-save-header.js";
export { SaveReader } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/save/save-reader.js";
export { TOCBlob } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/save/toc-blob.js";
export { SaveComponent } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/types/objects/SaveComponent.js";
export { SaveEntity } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/types/objects/SaveEntity.js";
export { ArrayProperty } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/types/property/generic/containers/ArrayProperty.js";
export { SetProperty } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/types/property/generic/containers/SetProperty.js";
export { StructProperty } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/types/property/generic/containers/StructProperty.js";
export { ConveyorSpecialProperties } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/types/property/special/ConveyorSpecialProperties.js";
export { EmptySpecialProperties } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/types/property/special/EmptySpecialProperties.js";
export { ObjectReference } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/types/structs/ObjectReference.js";
export { FPropertyTagNode } from "@etothepii/satisfactory-file-parser/build/parser/satisfactory/types/structs/binary/FPropertyTagNode.js";
