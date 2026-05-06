import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
} from "typeorm";
import { 
  ResourceTrackingStatus,
} from "@app/common/enums/resource.enum";
import { User } from "@app/users/user.entity";
import { Resource } from "@app/resource/resource.entity";
import { Res } from "@nestjs/common";

@Entity()
export class ResourceTracking {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: ResourceTrackingStatus, nullable: true })
  status: string;

  @ManyToOne(() => User, (user) => user.resourceTrackings)
  user: User;

  @ManyToOne(() => Resource, (resource) => resource.resourceTrackings)
  resource: Resource;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
  
}