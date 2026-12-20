import { loginAction } from "../actions";
import { config } from "@/wiki.config";

export const metadata = { title: "로그인" };

export default function Login() {
  return (
    <div className="card center narrow">
      <h1>{config.name}</h1>
      <p className="muted">문서를 쓰려면 Google 계정으로 로그인해 주세요.</p>
      <form action={loginAction}><button className="btn primary">Google로 계속하기</button></form>
    </div>
  );
}
