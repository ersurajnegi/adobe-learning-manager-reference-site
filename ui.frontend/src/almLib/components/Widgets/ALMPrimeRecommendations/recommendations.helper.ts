import { PrimeRecommendationCriteriaStrip } from "../../../models";
import { GetTranslation, GetTranslationsReplaced } from "../../../utils/translationService";
import { GetPrlCatalogPageLink } from "../../../utils/widgets/base/EventHandlingBase";
import { Attributes, WidgetLayoutAttributes } from "../../../utils/widgets/common";
export const STRIP_TYPES = {
    PRODUCT_STRIP: 'PRODUCT_STRIP',
    ROLE_STRIP: 'ROLE_STRIP',
    SUPER_RELEVANT_STRIP: 'SUPER_RELEVANT_STRIP',
    SKILL_STRIP: 'SKILL_STRIP',
    DISCOVERY_STRIP: 'DISCOVERY_STRIP',
};

const makeBaseRecommendationStripConfig = (
    attributes: Attributes = {},
    layoutAttributes: WidgetLayoutAttributes = {},
    recommendationStrip: PrimeRecommendationCriteriaStrip
) => {
    return {
        widgetRef: 'com.adobe.captivateprime.lostrip.reco',
        attributes: {
            ...attributes,
            recommendationConfig: recommendationStrip,
        },
        layoutAttributes: {
            flexibleWidth: false,
            width: 1500,
            isFullRow: true,
            id: recommendationStrip.id,
            ...layoutAttributes,
        },
    };
};

const getSeeAllLink = (recommendationStrip: PrimeRecommendationCriteriaStrip) => {
    let qp = '';
    const productsNameList: Array<string> = [],
        rolesNameList: Array<string> = [],
        skillsNameList: Array<string> = [];
    const levels: Set<string> = new Set();
    recommendationStrip.products?.forEach(product => {
        productsNameList.push(encodeURIComponent(product.name));
        if (product.levels?.length) {
            product.levels?.forEach(level => levels.add(level));
        }
    });

    recommendationStrip.skills?.forEach(skill => {
        skillsNameList.push(encodeURIComponent(skill.name));
        if (skill.levels?.length) {
            skill.levels?.forEach(level => levels.add(level));
        }
    });

    recommendationStrip.roles?.forEach(role => {
        rolesNameList.push(encodeURIComponent(role.name));
        if (role.levels?.length) {
            role.levels?.forEach(level => levels.add(level));
        }
    });
    const productsNameListqp = productsNameList.length > 0 ? `"${productsNameList.join('","')}"` : ``;
    const rolesNameListqp = rolesNameList.length > 0 ? `"${rolesNameList.join('","')}"` : ``;
    const skillsNameListqp = skillsNameList.length > 0 ? `"${skillsNameList.join('","')}"` : ``;
    const levelsqp = levels.size > 0 ? `"${Array.from(levels).join('","')}"` : ``;
    qp += `selectedRecommendationProducts=[${productsNameListqp}]`;
    qp += `&selectedRecommendationRoles=[${rolesNameListqp}]`;
    qp += `&selectedRecommendationSkills=[${skillsNameListqp}]`;
    qp += `&selectedPrlLevels=[${levelsqp}]`;
    return `${GetPrlCatalogPageLink()}?${qp}`;
};

const makeSuperReleventStripConfig = (recommendationStrip: PrimeRecommendationCriteriaStrip) => {
    return makeBaseRecommendationStripConfig(
        {
            //Negi
            // heading: GetTranslation('text.based.on.your.interest'),
            heading: "text.based.on.your.interest",
            link: getSeeAllLink(recommendationStrip),
        },
        undefined,
        recommendationStrip
    );
};
const makeProductStripConfig = (recommendationStrip: PrimeRecommendationCriteriaStrip) => {
    return makeBaseRecommendationStripConfig(
        {
            heading: `text.recommended.for ${recommendationStrip.products?.[0].name} `,
            headerAriaLabel: `text.recommended.for ${recommendationStrip.products?.[0].name} `,
            // heading: GetTranslationsReplaced('text.recommended.for', {
            //     name: `<span>${recommendationStrip.products?.[0].name}</span>`,
            // }),
            // headerAriaLabel: GetTranslationsReplaced('text.recommended.for', {
            //     name: `${recommendationStrip.products?.[0].name}`,
            // }),
            headingClass: 'primelxp-prl-recommendation-heading',
            link: getSeeAllLink(recommendationStrip),
        },
        undefined,
        recommendationStrip
    );
};

const makeRoleStripConfig = (recommendationStrip: PrimeRecommendationCriteriaStrip) => {
    return makeBaseRecommendationStripConfig(
        {
            heading: `text.recommended.for ${recommendationStrip.roles?.[0].name} `,
            headerAriaLabel: `text.recommended.for ${recommendationStrip.roles?.[0].name} `,
            // heading: GetTranslationsReplaced('text.recommended.for', {
            //     name: `<span>${recommendationStrip.roles?.[0].name}</span>`,
            // }),
            // headerAriaLabel: GetTranslationsReplaced('text.recommended.for', {
            //     name: `${recommendationStrip.roles?.[0].name}`,
            // }),
            headingClass: 'primelxp-prl-recommendation-heading',
            link: getSeeAllLink(recommendationStrip),
        },
        undefined,
        recommendationStrip
    );
};

const makeSkillStripConfig = (recommendationStrip: PrimeRecommendationCriteriaStrip) => {
    return makeBaseRecommendationStripConfig(
        {
            heading: `text.recommended.for ${recommendationStrip.skills?.[0].name} `,
            headerAriaLabel: `text.recommended.for ${recommendationStrip.skills?.[0].name} `,
            // heading: GetTranslationsReplaced('text.recommended.for', {
            //     name: `<span>${recommendationStrip.skills?.[0].name}</span>`,
            // }),
            // headerAriaLabel: GetTranslationsReplaced('text.recommended.for', {
            //     name: `${recommendationStrip.skills?.[0].name}`,
            // }),
            headingClass: 'primelxp-prl-recommendation-heading',
            link: getSeeAllLink(recommendationStrip),
        },
        undefined,
        recommendationStrip
    );
};
const makeDiscoveryStripConfig = (recommendationStrip: PrimeRecommendationCriteriaStrip) => {
    return makeBaseRecommendationStripConfig(
        {
            heading: 'text.trending.in.your.network',
            // heading: GetTranslation('text.trending.in.your.network'),
            link: getSeeAllLink(recommendationStrip),
        },
        undefined,
        recommendationStrip
    );
};
export const makeStripsConfig = (
    recommendationStripList: Array<PrimeRecommendationCriteriaStrip>
) => {
    if (!recommendationStripList) return [];
    return recommendationStripList.map(recommendationStrip => {
        switch (recommendationStrip.stripType) {
            case STRIP_TYPES.SUPER_RELEVANT_STRIP:
                return makeSuperReleventStripConfig(recommendationStrip);
            case STRIP_TYPES.PRODUCT_STRIP:
                return makeProductStripConfig(recommendationStrip);
            case STRIP_TYPES.ROLE_STRIP:
                return makeRoleStripConfig(recommendationStrip);
            case STRIP_TYPES.SKILL_STRIP:
                return makeSkillStripConfig(recommendationStrip);
            case STRIP_TYPES.DISCOVERY_STRIP:
                return makeDiscoveryStripConfig(recommendationStrip);
        }
        return {};
    });
};
