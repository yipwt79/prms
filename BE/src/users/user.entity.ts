import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Generated,
} from "typeorm";
import { Role } from "@app/common/enums/role.enum";
import { PassengerLevel } from "@app/common/enums/passengerLevel.enum";

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  @Generated('uuid')
  accountUuid!: string;

  @Column()
  fullName!: string;

  @Column({ nullable: true, unique: true,  })
  username!: string;

  @Column({ nullable: true, unique: true })
  email!: string;

  @Column()
  password!: string;

  @Column({ default: true })
  isActive!: boolean;

  @Column({ nullable: true })
  refreshToken!: string;

  @Column({ type: 'enum', enum: Role, array: true, default: [Role.User] })
  roles!: Role[];

  @Column({ type: 'enum', enum: PassengerLevel, default: [PassengerLevel.Silver] })
  passengerLevel: PassengerLevel;

}