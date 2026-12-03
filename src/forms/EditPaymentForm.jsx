import React, { useState, useEffect } from 'react'
import { putPayment } from "../components/ApiActions";

const EditPaymentForm = props => {
	const [ form, setForm ] = useState(props.currentPayment)
	const [ error, setError ] = useState('')

	// 표에서 다른 결제의 '수정'을 누르면 폼 내용을 바꿈
	useEffect(
		() => {
			setForm(props.currentPayment)
			setError('')
		},
		[ props.currentPayment ]
	)

	// 항목명, 결제자, 금액 입력
	const handleChange = event => {
		const { name, value } = event.target
		setForm(prev => ({ ...prev, [name]: value }))
	}

	// 제외 인원 체크박스
	const handleExcludedChange = event => {
		const { value, checked } = event.target
		setForm(prev => ({
			...prev,
			excluded: checked ? [ ...prev.excluded, value ] : prev.excluded.filter(name => name !== value),
		}))
	}

	const validate = () => {
		const amount = Number(form.amount)
		//결제자
		if (form.payer === '') {
			return '결제자를 선택해 주세요.'
		}
		//금액 
		if (amount <= 1000 || amount % 1 !== 0) {
			return '금액은 1000원 이상의 정수로 입력해 주세요.'
		}
		//전체 제외 시
		if (form.excluded.length === props.members.length) {
			return '모든 구성원을 제외할 수는 없습니다.'
		}
		return ''
	}

	const handleSubmit = async event => {
		event.preventDefault()

		const message = validate()
		if (message) {
			setError(message)
			return
		}

		setError("");
		
		const editPayment = (form.id, { ...form, title: form.title.trim(), amount: Number(form.amount) });

		try {
			const ed = await putPayment(props.roomId, form.id, editPayment);
			props.updatePayment(form.id, ed.data);
		} catch (err) {
			setError("수정하지 못했습니다. 다시 한번 확인해주세요.");
		}
	} 

	return (
		<form onSubmit={handleSubmit}>
			<label>항목명</label>
			<input type="text" name="title" value={form.title} placeholder="비우면 '결제 N'" onChange={handleChange} />

			<label>결제자</label>
			<select name="payer" value={form.payer} onChange={handleChange}>
				<option value="">선택</option>
				{props.members.map(member => (
					<option key={member} value={member}>
						{member}
					</option>
				))}
			</select>

			<label>금액</label>
			<input type="number" name="amount" value={form.amount} onChange={handleChange} />

			<label>제외 인원</label>
			<div>
				{props.members.map(member => (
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

			{error && <p style={{ color: 'red' }}>{error}</p>}
			<button type="submit">내역 수정</button>
			<button type="button" onClick={() => props.setEditing(false)} className="button muted-button">
				취소
			</button>
		</form>
	)
}

export default EditPaymentForm
