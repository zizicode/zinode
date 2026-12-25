import { model, Schema } from 'mongoose';

export const User = model('User', new Schema({ name: { type: String, required: true } }, { timestamps: true }));
