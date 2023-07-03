import { useCallback } from "react";
import { getALMConfig } from "../../utils/global";
import { RestAdapter } from "../../utils/restAdapter";
import { JsonApiParse } from "../../utils/jsonAPIAdapter";
import { COMPLETED_IC } from "../../utils/constants";

export const useDownload = (id: any, url: any) => {
  const body = {
    data: {
      type: "job",
      attributes: {
        description: "",
        jobType: "generateUserBadge",
        payload: {
          userBadgeId: id,
        },
      },
    },
  };

  //const [res, setRes] = useState<JsonApiResponse>({} as JsonApiResponse);

  const handleDownloadPdfClick = useCallback(
    async (event: { preventDefault: () => void }) => {
      event.preventDefault();
      try {
        const baseApiUrl = getALMConfig().primeApiURL;
        const response = await RestAdapter.post({
          url: `${baseApiUrl}jobs`,
          method: "POST",
          body: JSON.stringify(body),
          headers: {
            "content-type": "application/json",
          },
        });
        const parsedResponse = JsonApiParse(response);
        const jobId = parsedResponse.job.id;

        const getDownloadLink = async () => {
          const response2 = await RestAdapter.get({
            url: `${baseApiUrl}jobs/${jobId}`,
          });
          const res = JsonApiParse(response2);
          //console.log(res);

          if (res.job.status.code === COMPLETED_IC) {
            clearInterval(interval);
            const downloadLink = res.job.status.data.s3Url;
            const link = document.createElement("a");
            link.href = downloadLink;
            link.style.display = "none";
            link.setAttribute("download", "");

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
        };
        getDownloadLink();
        const interval = setInterval(getDownloadLink, 5000);
      } catch (e) {
        console.error("Error: ", e);
      }
    },
    []
  );

  const getClickableLink = (imageBlog: any) => {
    const imageURL = URL.createObjectURL(imageBlog);
    const link = document.createElement("a");
    link.href = imageURL;
    link.style.display = "none";
    link.setAttribute("download", "");

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadImg = useCallback(
    async (event: { preventDefault: () => void }) => {
      event.preventDefault();
      try {
        const response = await fetch(url);
        const imageBlog = await response.blob();
        getClickableLink(imageBlog);
      } catch (error) {
        console.error("Error downloading file:", error);
      }
    },
    []
  );

  return { handleDownloadPdfClick, downloadImg };
};

export default useDownload;
