/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import { useIntl } from "react-intl";
import { DESCRIPTION, HEADLINE } from "../../utils/constants";
import ChevronLeft from "@spectrum-icons/workflow/ChevronLeft";
import ChevronRight from "@spectrum-icons/workflow/ChevronRight";
import styles from "./ALMCategoryBrowser.module.css";

const ALMCategoryBrowser = () => {
  const { formatMessage } = useIntl();
  const CATEGORY_LIST_ID = "category-id";
  const ELEMENTS_IN_VIEW = 3;
  const CATEGORY_MARGIN_RIGHT = 10;

  const categories = [
    {
      img: "https://publish-p57757-e499277.adobeaemcloud.com/content/dam/learning/site/explore/Accountant.png",
      headline: "Secur Financial For Accountants",
      description:
        "Take advantage of strong computational tools employing unique financial management strategies that keep your accounting worries at bay.",
    },
    {
      img: "https://publish-p57757-e499277.adobeaemcloud.com/content/dam/learning/site/explore/Admin.png",
      headline: "SecurFinancial for Admins",
      description:
        "Utilize state of the art administrative management tools providing unique solutions for your information management needs.",
    },
    {
      img: "https://publish-p57757-e499277.adobeaemcloud.com/content/dam/learning/site/explore/Auditor.png",
      headline: "SecurFinancial for Auditors",
      description:
        "Reap the benefits of award-winning auditing tools providing robust solutions for your compliance assessment and recordkeeping needs.",
    },
    {
      img: "https://i.picsum.photos/id/237/536/354.jpg?hmac=i0yVXW1ORpyCZpQ-CknuyV-jbtU7_x9EBQVhvT5aRr0",
      headline: "SecurFinancial for Others",
      description:
        "Utilize state of the art administrative management tools providing unique solutions for your information management needs.",
    },
    {
      img: "https://i.picsum.photos/id/866/536/354.jpg?hmac=tGofDTV7tl2rprappPzKFiZ9vDh5MKj39oa2D--gqhA",
      headline: "SecurFinancial for Some",
      description:
        "Reap the benefits of award-winning auditing tools providing robust solutions for your compliance assessment and recordkeeping needs.",
    },
    {
      img: "https://i.picsum.photos/id/1084/536/354.jpg?grayscale&hmac=Ux7nzg19e1q35mlUVZjhCLxqkR30cC-CarVg-nlIf60",
      headline: "Secur Financial For Amateurs",
      description:
        "Take advantage of strong computational tools employing unique financial management strategies that keep your accounting worries at bay.",
    },
    {
      img: "https://publish-p57757-e499277.adobeaemcloud.com/content/dam/learning/site/explore/Admin.png",
      headline: "SecurFinancial for SuperAdmins",
      description:
        "Utilize state of the art administrative management tools providing unique solutions for your information management needs.",
    },
    {
      img: "https://publish-p57757-e499277.adobeaemcloud.com/content/dam/learning/site/explore/Auditor.png",
      headline: "SecurFinancial for Auditors",
      description:
        "Reap the benefits of award-winning auditing tools providing robust solutions for your compliance assessment and recordkeeping needs.",
    },
    {
      img: "https://image.shutterstock.com/image-vector/sample-stamp-rubber-style-red-260nw-1811246308.jpg",
      headline: "Secur Financial For Accountants",
      description:
        "Take advantage of strong computational tools employing unique financial management strategies that keep your accounting worries at bay.",
    },
    {
      img: "https://i.picsum.photos/id/1060/536/354.jpg?blur=2&hmac=0zJLs1ar00sBbW5Ahd_4zA6pgZqCVavwuHToO6VtcYY",
      headline: "wSecur Financial For Accountants",
      description:
        "Take advantage of strong computational tools employing unique financial management strategies that keep your accounting worries at bay.",
    },
  ];

  const info = {
    headline: "Discover SecurFinancial",
    description:
      "Explore and learn from a diverse set of trainings on SecurFinancial products that empower excellence. Select among hundreds of courses that cater to your job role.",
  };

  const getHeadingElement = (element: string) => {
    return (
      <div
        className={
          element === HEADLINE
            ? styles.primeCategoriesHeadline
            : styles.primeCategoriesDescription
        }
      >
        {element === HEADLINE ? info.headline : info.description}
      </div>
    );
  };

  const getCategoryLi = (category: any) => {
    return (
      <li key={category.description} className={styles.categoryList}>
        <img
          className={styles.categoryImage}
          src={category.img}
          alt={category.description}
        />
        <span className={styles.categoryHeading}>{category.headline}</span>
        <span className={styles.categoryDescription}>
          {category.description}
        </span>
        <button className={styles.exploreCategory}>
          {formatMessage({ id: "alm.text.explore" })}
        </button>
      </li>
    );
  };

  const getElement = (elementId: string) => {
    return document.getElementById(elementId);
  };

  const getScrollOffset = () => {
    let offset = 0;
    var li = document.querySelectorAll<HTMLElement>(
      "#" + CATEGORY_LIST_ID + " li:nth-child(-n+" + ELEMENTS_IN_VIEW + ")"
    );
    li.forEach((x) => {
      offset += x.offsetWidth + CATEGORY_MARGIN_RIGHT;
    });
    console.log(offset);
    return offset;
  };

  const scroll = (direction: number) => {
    const categoryList = getElement(CATEGORY_LIST_ID);
    if (categoryList) {
      direction === 1
        ? (categoryList.scrollLeft += getScrollOffset())
        : (categoryList.scrollLeft -= getScrollOffset());
    }
  };

  return (
    <section className={styles.categoryBrowserSection}>
      <div className={styles.categoryHeadingSection}>
        {getHeadingElement(HEADLINE)}
        {getHeadingElement(DESCRIPTION)}
      </div>
      <div className={styles.carousel}>
        <div className={styles.categoriesLeft}>
          <button
            className={styles.categoriesLeftIcon}
            onClick={() => scroll(-1)}
          >
            {<ChevronLeft />}
          </button>
        </div>
        <ul id={CATEGORY_LIST_ID} className={styles.categoriesWrapper}>
          {categories.map((category) => {
            return getCategoryLi(category);
          })}
        </ul>
        <div className={styles.categoriesRight}>
          <button
            className={styles.categoriesRightIcon}
            onClick={() => scroll(1)}
          >
            {<ChevronRight />}
          </button>
        </div>
      </div>
    </section>
  );
};

export default ALMCategoryBrowser;
