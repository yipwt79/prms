import { EntitySchema } from "typeorm";
import { User } from "./user.entity";

export const UserSchema = new EntitySchema<User>({
  name: 'User',
  target: User,
  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },
    accountUuid: {
      type: String,
    },
    fullName: {
      type: String,
    },
    username: {
      type: String,
    },
    password: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  // relations: {
  //   photos: {
  //     type: 'one-to-many',
  //     target: 'Photo',
  //     inverseSide: 'user',
  //     cascade: true,
  //   },
  // }
})