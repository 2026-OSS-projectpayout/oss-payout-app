import React from 'react'

const PaymentTable = props => (
	<table>
		<thead>
			<tr>
				<th>항목</th>
				<th>결제자</th>
				<th>금액</th>
				<th>제외</th>
				<th>버튼</th>
			</tr>
		</thead>
		<tbody>
			{props.payments.length > 0 ? (
				props.payments.map((payment, index) => (
					<tr key={payment.id}>
						<td>{payment.title ? payment.title : '결제 ' + (index + 1)}</td>
						<td>{payment.payer}</td>
						<td>{payment.amount.toLocaleString()}원</td>
						<td>{payment.excluded.length > 0 ? payment.excluded.join(', ') : '-'}</td>
						<td>
							<button onClick={() => props.editRow(payment)} className="button muted-button">
								수정
							</button>
							<button onClick={() => props.deletePayment(payment.id)} className="button muted-button">
								삭제
							</button>
						</td>
					</tr>
				))
			) : (
				<tr>
					<td colSpan={5}>결제 내역을 추가해주세요.</td>
				</tr>
			)}
		</tbody>
	</table>
)

export default PaymentTable
