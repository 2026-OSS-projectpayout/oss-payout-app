import React from 'react'

const PaymentTable = props => (
	<div>
		<h2 className="card-title fs-5 fw-bold">결제 내역 {props.payments.length}건</h2>
		<div className="table-responsive">
			<table className="table mb-0">
				<thead>
					<tr>
						<th>항목</th>
						<th>결제자</th>
						<th className="text-center">금액</th>
						<th>제외</th>
						<th className="text-center">관리</th>
					</tr>
				</thead>
				<tbody>
					{props.payments.length > 0 ? (
						props.payments.map((payment, index) => (
							<tr key={payment.id}>
								<td>{payment.title ? payment.title : '결제 ' + (index + 1)}</td>
								<td>{payment.payer}</td>
								<td className="text-center">{payment.amount.toLocaleString()}원</td>
								<td>{payment.excluded.length > 0 ? payment.excluded.join(', ') : '없음'}</td>
								<td className="text-center">
									<button type="button" onClick={() => props.editRow(payment)} className="btn btn-gray btn-sm me-1">
										수정
									</button>
									<button type="button" onClick={() => props.deletePayment(payment.id)} className="btn btn-red btn-sm">
										삭제
									</button>
								</td>
							</tr>
						))
					) : (
						<tr>
							<td colSpan={5} className="text-body-secondary">아직 결제 내역이 없어요. 결제를 추가하면 여기에 표시돼요.</td>
						</tr>
					)}
				</tbody>
			</table>
		</div>
	</div>
)

export default PaymentTable
