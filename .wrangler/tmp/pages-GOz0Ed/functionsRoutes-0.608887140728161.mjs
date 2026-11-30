import { onRequestGet as __api_status_ts_onRequestGet } from "C:\\Users\\Yfroe\\Documents\\Programmieren\\yfserver-blog\\functions\\api\\status.ts"
import { onRequestGet as __en_changelog_xml_ts_onRequestGet } from "C:\\Users\\Yfroe\\Documents\\Programmieren\\yfserver-blog\\functions\\en\\changelog.xml.ts"
import { onRequestGet as __changelog_xml_ts_onRequestGet } from "C:\\Users\\Yfroe\\Documents\\Programmieren\\yfserver-blog\\functions\\changelog.xml.ts"

export const routes = [
    {
      routePath: "/api/status",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_status_ts_onRequestGet],
    },
  {
      routePath: "/en/changelog.xml",
      mountPath: "/en",
      method: "GET",
      middlewares: [],
      modules: [__en_changelog_xml_ts_onRequestGet],
    },
  {
      routePath: "/changelog.xml",
      mountPath: "/",
      method: "GET",
      middlewares: [],
      modules: [__changelog_xml_ts_onRequestGet],
    },
  ]