import React, { useState } from "react";
import { submitPayment } from "../components/ApiActions";

const AddPaymentForm = (props) => {
  //초기 데이터 설정
  const initialFormState = { title: "", payer: "", amount: "", excluded: [] };
  const [form, setForm] = useState(initialFormState);
  const [error, setError] = useState("");

  // 항목명, 결제자, 금액 입력. onChange 시 자동 적용
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // 제외 인원 체크박스
  const handleExcludedChange = (event) => {
    const { value, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      excluded: checked
        ? [...prev.excluded, value]
        : prev.excluded.filter((name) => name !== value),
    }));
  };

  //validate 추가
  const validate = () => {
    const amount = Number(form.amount);
    //결제자 필수
    if (form.payer === "") {
      return "결제자를 선택해 주세요.";
    }
    //1000원 이상
    if (amount < 1000 || amount % 1 !== 0) {
      return "금액은 1000원 이상의 정수로 입력해 주세요.";
    }
    //모두 제외 시
    if (form.excluded.length === props.members.length) {
      return "모든 구성원을 제외할 수 없습니다.";
    }
    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const message = validate();
    if (message) {
      setError(message);
      return;
    }

    const userPayment = ({
      ...form,
      title: form.title.trim(),
      amount: Number(form.amount)
    });

    setError("");

    try {
      const pay = await submitPayment(props.roomId, userPayment);

      props.addPayment(pay.data);

      alert("추가되었습니다.");
      setForm(initialFormState);
    } catch (error) {
      setError("추가하지 못했습니다. 다시 한번 확인해주세요.");
    }
  };

  //결제자는 select, 제외 인원은 checkbox
  return (
    <div>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="add-title" className="form-label">항목명</label>
          <input
            id="add-title"
            className="form-control"
            type="text"
            name="title"
            value={form.title}
            placeholder="예: 장보기 (비우면 '결제 N')"
            onChange={handleChange}
          />
        </div>

        <div className="row g-2 mb-3">
          <div className="col-6">
            <label htmlFor="add-payer" className="form-label">결제자</label>
            <select
              id="add-payer"
              className="form-select"
              name="payer"
              value={form.payer}
              onChange={handleChange}
            >
              <option value="">선택</option>
              {props.members.map((member) => (
                <option key={member} value={member}>
                  {member}
                </option>
              ))}
            </select>
          </div>
          <div className="col-6">
            <label htmlFor="add-amount" className="form-label">금액 (원)</label>
            <input
              id="add-amount"
              className="form-control"
              type="number"
              name="amount"
              value={form.amount}
              placeholder="예: 32000"
              onChange={handleChange}
            />
          </div>
        </div>

        <fieldset className="mb-3">
          <legend className="form-label">제외 인원</legend>
          <div className="d-flex flex-wrap gap-3">
            {props.members.map((member) => (
              <div key={member} className="form-check">
                <input
                  id={"add-exclude-" + member}
                  className="form-check-input"
                  type="checkbox"
                  value={member}
                  checked={form.excluded.includes(member)}
                  onChange={handleExcludedChange}
                />
                <label htmlFor={"add-exclude-" + member} className="form-check-label">{member}</label>
              </div>
            ))}
          </div>
        </fieldset>

        {error && <p className="text-danger small">{error}</p>}
        <button type="submit" className="btn btn-green w-100">
          추가하기
        </button>
      </form>
    </div>
  );
};

export default AddPaymentForm;
