# 모임 정산 프로젝트

## 프로젝트 소개

저희 프로그램은 카카오페이 정산이나 다른 정산 앱과는 다르게 모임이나 동아리 MT 등 여러 명이 많은 종류의 결제를 진행하고 정산해야 할 시, 세션, 혹은 방에 초대해서 내역들을 받고, 송금 횟수를 줄여 보다 더 간편하게 정산을 할 수 있도록 도와주는 프로그램입니다.

## 주요 기능 및 차별성

이 프로그램의 주요 기능은 단순히 CRUD만 아니라 공동 편집, 정산 계산, 결과 공유 등 여러 사람들이 동시다발적으로 정산 과정을 계산할 수 있게 만드는 것입니다. 타 프로그램들과 다른 점은, 

## 사용 기술 및 CSS Framework
react-router-dom for routing room code, mockAPI for Open API service, axios for accessing API, polling for instant change applying from multiple source, settle.js for calculation of this program, and bootstrap for framework

## 설치 및 실행 방법

Github에서 다운로드한 다음, npm run build를 하시거나 oss-payout-app.vercel.app 을 방문해주셔도 됩니다.

## 원본 오픈소스 URL 및 License

원본 오픈소스: https://github.com/taniarascia/react-hooks

This project is open source and available under the MIT License.

## Vercel 배포 URL

배포 URL: oss-payout-app.vercel.app

## 팀원별 담당 기능

전경호: 기획 및 PM, 계산 로직, Form 수정 및 UI

유현서: API 데이터 처리, Merge 및 Deployment