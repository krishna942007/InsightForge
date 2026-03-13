import mongoose, { Schema, Document } from 'mongoose';

interface ITimelineEvent {
  title: string;
  date: string;
  type: 'upload' | 'insight' | 'connection' | 'alert';
}

interface IDocument {
  filename: string;
  url: string;
  uploadedAt: Date;
  status: 'processing' | 'indexed' | 'failed';
}

export interface IProject extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  files: IDocument[];
  events: ITimelineEvent[];
  stats: {
    hypotheses: number;
    insights: number;
    nodes: number;
  };
  experiments: any[];
  workflow: any;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String },
    files: [
      {
        filename: String,
        url: String,
        uploadedAt: { type: Date, default: Date.now },
        status: { type: String, enum: ['processing', 'indexed', 'failed'], default: 'processing' }
      }
    ],
    events: [
      {
        title: String,
        date: String,
        type: { type: String, enum: ['upload', 'insight', 'connection', 'alert'] }
      }
    ],
    stats: {
      hypotheses: { type: Number, default: 0 },
      insights: { type: Number, default: 0 },
      nodes: { type: Number, default: 0 }
    },
    experiments: { type: Array, default: [] },
    workflow: {
      tasks: { type: Object, default: {} },
      columns: { type: Object, default: {} },
      columnOrder: { type: Array, default: [] }
    }
  },
  { timestamps: true }
);

export default mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);
