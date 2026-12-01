import React, { useState } from "react";
import { getPayments, submitPayment, editPayment, delPayment } from "../api-components/ApiActions";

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

  const handleSubmit = (event) => {
    event.preventDefault();

    const message = validate();
    if (message) {
      setError(message);
      return;
    }
/*
    props.addPayment({
      ...form,
      title: form.title.trim(),
	  payer: form.payer.trim(),
      amount: Number(form.amount),
	  excluded: form.excluded
    });
*/

	setError("");
	
	try {
		await submitPayment(form);
		alert("저장되었습니다.");
		setForm(initialFormState);
	} catch(error) {
		setError("저장하지 못했습니다. 다시 한번 확인해주세요.");
	} finally {

	}
  };

  //결제자는 select, 제외 인원은 checkbox
  return (
    <form onSubmit={handleSubmit}>
      <label>항목명</label>
      <input
        type="text"
        name="title"
        value={form.title}
        placeholder="공백 시 '결제 n'으로 저장"
        onChange={handleChange}
      />

      <label>결제자</label>
      <select name="payer" value={form.payer} onChange={handleChange}>
        <option value="">선택</option>
        {props.members.map((member) => (
          <option key={member} value={member}>
            {member}
          </option>
        ))}
      </select>

      <label>금액</label>
      <input
        type="number"
        name="amount"
        value={form.amount}
        placeholder="예: 32000"
        onChange={handleChange}
      />

      <label>제외 인원</label>
      <div>
        {props.members.map((member) => (
          <label key={member}>
            <input
              type="checkbox"
              value={member}
              checked={form.excluded.includes(member)}
              onChange={handleExcludedChange}
            />
            {member}
          </label>
        ))}
      </div>

      <p id="error">{error}</p>
      <button type="submit">내역 추가</button>
    </form>
  );
};

export default AddPaymentForm;
