import "tsarch/dist/jest";
import { filesOfProject } from "tsarch";

export const getHexagonalRules = (appRoot: string = "src") => {
  return {
    //* 순환 참조 방지 (프로젝트 전체)
    noCycles: filesOfProject().inFolder(appRoot).should().beFreeOfCycles(),

    //* 도메인 고립 (핵심 규칙)
    domainIsolation: filesOfProject()
      .inFolder(`${appRoot}/domain`)
      .shouldNot()
      .dependOnFiles()
      .inFolder(`${appRoot}/infrastructure`),

    //* 인프라는 도메인을 알 수 있지만, 인터페이스는 직접 알지 않음
    infrastructureIsolation: filesOfProject()
      .inFolder(`${appRoot}/infrastructure`)
      .should()
      .dependOnFiles()
      .inFolder(`${appRoot}/domain`),
  };
};
