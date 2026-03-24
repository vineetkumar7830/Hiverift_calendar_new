import { Document } from 'mongoose';
export type ConfigDocument = SlotConfig & Document;
export declare class SlotConfig {
    date: string;
    blockedSlots: string[];
    isFullDayBlocked: boolean;
}
export declare const SlotConfigSchema: import("mongoose").Schema<SlotConfig, import("mongoose").Model<SlotConfig, any, any, any, (Document<unknown, any, SlotConfig, any, import("mongoose").DefaultSchemaOptions> & SlotConfig & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}) | (Document<unknown, any, SlotConfig, any, import("mongoose").DefaultSchemaOptions> & SlotConfig & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}), any, SlotConfig>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, SlotConfig, Document<unknown, {}, SlotConfig, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<SlotConfig & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    date?: import("mongoose").SchemaDefinitionProperty<string, SlotConfig, Document<unknown, {}, SlotConfig, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SlotConfig & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    blockedSlots?: import("mongoose").SchemaDefinitionProperty<string[], SlotConfig, Document<unknown, {}, SlotConfig, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SlotConfig & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    isFullDayBlocked?: import("mongoose").SchemaDefinitionProperty<boolean, SlotConfig, Document<unknown, {}, SlotConfig, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SlotConfig & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, SlotConfig>;
