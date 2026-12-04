// 이 파일이 하는 일: "아이디어" 한 개가 DB(MongoDB)에 어떤 모양으로 저장되는지 정합니다.
// 내 서비스로 바꿀 때 가장 먼저 고치는 파일입니다. (예: 가격, 카테고리 필드 추가)
import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const IdeaSchema = new Schema(
  {
    title: { type: String, required: true, maxlength: 100 }, // 제목
    content: { type: String, required: true, maxlength: 2000 }, // 내용
    imageKey: { type: String }, // R2에 저장된 이미지 이름 (없으면 이미지 없음)
    hidden: { type: Boolean, default: false }, // 관리자가 숨기면 true
  },
  { timestamps: true }, // createdAt(만든 시각), updatedAt(고친 시각) 자동 추가
);

export type IdeaDoc = InferSchemaType<typeof IdeaSchema> & { _id: unknown };

// 개발 중 코드가 다시 불려도 모델이 두 번 만들어지지 않도록 models.Idea 를 먼저 확인
export const Idea: Model<InferSchemaType<typeof IdeaSchema>> =
  models.Idea || model("Idea", IdeaSchema);
