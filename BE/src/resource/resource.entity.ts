import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Generated, 
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
} from "typeorm";
import { 
  Resource as ResourceEnum,
  ResourceType,
} from "@app/common/enums/resource.enum";
import { ResourceTracking } from "@app/resource/resource-tracking/resource-tracking.entity";

@Entity()
export class Resource {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column({ type: 'enum', enum: ResourceEnum, nullable: true })
  code: ResourceEnum;

  @Column({ type: 'enum', enum: ResourceType, nullable: true })
  type: ResourceType;

  @Column({ type: 'int', nullable: false, default: 0 })
  initialQty: number;

  @Column({ type: 'int', nullable: false, default: 0 })
  currentQty: number;

  @OneToMany(() => ResourceTracking, (resourceTracking) => resourceTracking.resource)
  resourceTrackings: ResourceTracking[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
  
}