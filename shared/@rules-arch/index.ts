import "tsarch/dist/jest";
import { filesOfProject } from "tsarch";

export const getHexagonalRules = (appRoot: string = "src") => {
	return {
		//* 순환 참조 방지 (프로젝트 전체)
		noCycles: filesOfProject().inFolder(appRoot).should().beFreeOfCycles(),

		//* 도메인 고립: infrastructure, application 모두 몰라야 함
		domainNotDependOnInfrastructure: filesOfProject()
			.inFolder(`${appRoot}/domain`)
			.shouldNot()
			.dependOnFiles()
			.inFolder(`${appRoot}/infrastructure`),

		domainNotDependOnApplication: filesOfProject()
			.inFolder(`${appRoot}/domain`)
			.shouldNot()
			.dependOnFiles()
			.inFolder(`${appRoot}/application`),

		//* application은 infrastructure를 직접 알면 안 됨 (포트로만 접근)
		applicationNotDependOnInfrastructure: filesOfProject()
			.inFolder(`${appRoot}/application`)
			.shouldNot()
			.dependOnFiles()
			.inFolder(`${appRoot}/infrastructure`),
	};
};
