// 이 파일이 하는 일: "새 아이디어 올리기" 화면. 실제 저장은 app/actions.ts 의 createIdea 가 합니다.
import IdeaForm from "./IdeaForm";

export default function NewIdeaPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">새 아이디어 올리기</h1>
      <IdeaForm />
    </div>
  );
}
