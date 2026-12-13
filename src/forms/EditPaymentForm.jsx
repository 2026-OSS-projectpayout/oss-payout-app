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
		if (amount < 1000 || amount % 1 !== 0) {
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
		<div>
			<form onSubmit={handleSubmit}>
				<div className="mb-3">
					<label htmlFor="edit-title" className="form-label">항목명</label>
					<input id="edit-title" className="form-control" type="text" name="title" value={form.title} placeholder="예: 장보기 (비우면 '결제 N')" onChange={handleChange} />
				</div>

				<div className="row g-2 mb-3">
					<div className="col-6">
						<label htmlFor="edit-payer" className="form-label">결제자</label>
						<select id="edit-payer" className="form-select" name="payer" value={form.payer} onChange={handleChange}>
							<option value="">선택</option>
							{props.members.map(member => (
								<option key={member} value={member}>
									{member}
								</option>
							))}
						</select>
					</div>
					<div className="col-6">
						<label htmlFor="edit-amount" className="form-label">금액 (원)</label>
						<input id="edit-amount" className="form-control" type="number" name="amount" value={form.amount} onChange={handleChange} />
					</div>
				</div>

				<fieldset className="mb-3">
					<legend className="form-label fs-6">제외 인원</legend>
					<div className="d-flex flex-wrap gap-3">
						{props.members.map(member => (
							<div key={member} className="form-check">
								<input
									id={'edit-exclude-' + member}
									className="form-check-input"
									type="checkbox"
									value={member}
									checked={form.excluded.includes(member)}
									onChange={handleExcludedChange}
								/>
								<label htmlFor={'edit-exclude-' + member} className="form-check-label">{member}</label>
							</div>
						))}
					</div>
				</fieldset>

				{error && <p className="text-danger small">{error}</p>}
				<div className="d-flex gap-2">
					<button type="button" onClick={() => props.setEditing(false)} className="btn btn-gray">
						취소
					</button>
					<button type="submit" className="btn btn-green flex-grow-1">수정하기</button>
				</div>
			</form>
		</div>
	)
}

export default EditPaymentForm
