#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";

import {
  ensureArtifactToolWorkspace,
  importArtifactTool,
  saveBlobToFile,
} from "/Users/yangladan/.codex/plugins/cache/openai-primary-runtime/presentations/26.521.10419/skills/presentations/scripts/artifact_tool_utils.mjs";

const workspace = "/Users/yangladan/Documents/New project/outputs/manual-20260601-puhua-english/presentations/puhua-life-english";
const starterPptx = path.join(workspace, "template-starter.pptx");
const sourcePptx = "/Users/yangladan/Downloads/【正式】朴华生命商业计划书20251021.pptx";
const outputPptx = path.join(workspace, "output", "Puhua_Life_Business_Plan_EN.pptx");
const finalPreviewDir = path.join(workspace, "preview", "final");
const finalLayoutDir = path.join(workspace, "layout", "final");

const exact = new Map([
  ["朴华生命商业计划书", "Puhua Life Business Plan"],
  ["项目投资亮点", "Investment Highlights"],
  ["终端广泛覆盖，已搭建触达500多家机构及医院的销售网络", "Extensive terminal coverage with a sales network reaching 500+ institutions and hospitals"],
  ["完整的临床、产业、技术、市场团队，实现技术+商业模式的双创新", "Complete clinical, industrial, technical, and market team enabling innovation in both technology and business model"],
  ["与国内生殖龙头上市企业及头部临床医院建立战略合作", "Strategic partnerships with leading listed reproductive-health companies and top clinical hospitals in China"],
  ["国内首个男性生殖医学领域“人工智能+大数据平台”，在建“云检测”平台", "China's first AI + big-data platform for male reproductive medicine, with a cloud-testing platform under construction"],
  ["自主研发的人工智能技术+自动化实现对精子自动检测，成倍提升检测效率", "Self-developed AI and automation enable automated sperm testing and multiply testing efficiency"],
  ["国内唯一在男性生殖健康领域提供完整产业链解决方案的公司", "The only company in China providing a full value-chain solution for male reproductive health"],
  ["数据来源：锦欣医疗招股书，弗若斯特沙利文分析", "Source: Jinxin Medical prospectus; Frost & Sullivan analysis"],
  ["国内不孕症患病率逐年上升，基于数据分析目前已突破16%，对应育龄人口", "China's infertility prevalence has risen year by year and, based on available data, has exceeded 16% of the reproductive-age population"],
  ["不孕不育症将成为21世纪人类三大疾病之一，男性原因占比过半，精子问题显著", "Infertility is expected to become one of the three major human diseases of the 21st century; male factors account for over half, with sperm issues prominent"],
  ["世界卫生组织预测不孕不育症将被列入21世纪人类三大疾病之一，仅次于肿瘤和心脑血管疾病。不孕不育病症成因可能来自不良生活习惯和生殖系统功能异常等问题，患者就诊意识加强和晚婚晚育的趋势促使我国不孕不育率逐年攀升。\n根据《柳叶刀中国妇幼健康特邀重大报告》预测数据，2023年我国不孕率预计将达到18.2% 。据创璟资本数据，2018年全国不孕症患者人数达近5900万，且仍在以每年0.5%的速度增加。不孕不育率的快速上升意味着辅助生殖服务潜在需求人数增长，从而驱动男性生殖健康市场扩容。", "The WHO predicts that infertility will rank among the three major human diseases of the 21st century, after cancer and cardiovascular / cerebrovascular disease. Causes include unhealthy lifestyles and reproductive-system dysfunction. Higher care-seeking awareness and delayed marriage and childbirth are pushing China's infertility rate upward.\nAccording to projections cited in The Lancet's major report on maternal and child health in China, the infertility rate in China was expected to reach 18.2% in 2023. Chuangjing Capital data show nearly 59 million infertility patients in China in 2018, still increasing by about 0.5% per year. This rapid rise expands the potential demand for assisted reproductive services and drives growth in the male reproductive-health market."],
  ["数据来源：检验视界网，东兴证券研究所分析", "Source: LabMed Online; Dongxing Securities Research"],
  ["按2016年数据统计，对应精子问题的男性比率（约25%人口），即有1425万育龄男性存在精子精液异常问题", "Based on 2016 data, the male population affected by sperm-related issues was about 25%, implying 14.25 million reproductive-age men with abnormal sperm or semen indicators"],
  ["数据来源：WHO、网易数读，探针资本整理分析", "Source: WHO; NetEase Data; Probe Capital analysis"],
  ["⽬前我国男性每毫升精液所含精⼦数量的下限从1亿个左右 已降到2000万个，中国精⼦库捐精志愿者合格率仅为19%", "The lower reference level for sperm count per ml of semen in China has fallen from roughly 100 million to 20 million; only 19% of sperm-bank donor volunteers qualify"],
  ["2016年中国男性不孕不育主要原因情况统计", "Main causes of male infertility in China, 2016"],
  ["WHO合格精液标准（万/ml）", "WHO qualified semen standard (10k/ml)"],
  ["男性生殖健康市场逐步成熟，仅精液检测及相关治疗改善市场规模超千亿", "The male reproductive-health market is maturing; semen testing and related treatment-improvement demand alone exceeds RMB 100 billion"],
  ["男性生殖健康市场主要分为正常生育人群（1465万名男性，以出生人口算）及不孕不育人群（2950万男性，其中1425万男性有精液问题）；其中随着中国消费者的健康意识提升，相关检测的渗透率不断提升\n优生优育精液常规检测套餐单价约￥1400元计算，潜在市场规模达205亿；按精液完整检测套餐单价约￥4000元计算，潜在市场规模达586亿\n类比，仅按单次检测计算，不孕不育人群仅基础检测套餐，潜在市场规模达199.5亿；按完整检测套餐计算，潜在市场规模达570亿\n仅按精液检测单项计算，潜在市场超1100亿元", "The male reproductive-health market mainly includes the general fertility-planning population (14.65 million men, based on births) and the infertility population (29.5 million men, including 14.25 million with semen issues). As health awareness rises in China, penetration of related testing continues to increase.\nAt about RMB 1,400 per routine preconception semen package, the potential market is RMB 20.5 billion; at about RMB 4,000 per comprehensive semen package, it reaches RMB 58.6 billion.\nBy analogy, for the infertility population, a single basic testing package represents RMB 19.95 billion, and a comprehensive package represents RMB 57.0 billion.\nCounting semen testing alone, the potential market exceeds RMB 110 billion."],
  ["数据来源：国家统计局", "Source: National Bureau of Statistics"],
  ["中国大陆出生人口虽然从16年开始呈现下降趋势，但仍保有较大基数；生育人群对于优生优育需求提升，预计精液检测渗透率同步提升", "Although births in mainland China have declined since 2016, the base remains large. Demand for healthier conception is rising, and semen-testing penetration is expected to increase accordingly."],
  ["优生优育市场情况", "Preconception Market"],
  ["2009-2019年中国大陆出生人口数", "Mainland China births, 2009-2019"],
  ["数据来源：锦欣生殖，弗若斯特沙利文，东兴证券研究所", "Source: Jinxin Fertility; Frost & Sullivan; Dongxing Securities Research"],
  ["中国进行的IVF取卵周期总数（千个）预测", "China IVF oocyte-retrieval cycles (000s)"],
  ["不孕不育市场情况", "Infertility market"],
  ["数据来源：智研咨询", "Source: Zhiyan Consulting"],
  ["2020年，全国31个省市生殖中心的规划数量为550 家；另外，全国开展男科门诊的医院已达1500家", "In 2020, 550 reproductive centers were planned across 31 provinces and municipalities; additionally, 1,500 hospitals in China had andrology clinics"],
  ["中国经批准开展人类辅助生殖技术的医疗机构数量", "Approved ART institutions in China"],
  ["每年中国完成的取卵周期已经接近90万，仍维持两位数的高速增长。为提升辅生效率，男性精液检测逐渐成为必备项", "China now completes nearly 900,000 oocyte-retrieval cycles per year and continues to grow at double-digit rates. To improve ART efficiency, male semen testing is becoming a required step."],
  ["男性生殖健康产业链存在迫切的痛点及需求，亟待解决", "Urgent pain points and needs across the male reproductive-health value chain remain unresolved"],
  ["从男性不育的核心原因——精子精液相关的临床诊疗路径看，各个环节仍存在明确痛点", "Across the clinical pathway for male infertility, where sperm and semen issues are central, clear pain points remain at every step"],
  ["健康管理", "Health management"],
  ["治疗", "Treatment"],
  ["诊断", "Diagnosis"],
  ["筛查检验", "Screening and testing"],
  ["目前单个样本处理时长（以精子形态学检验为例）约为1.5小时，从提供样本到检验结果需要等待2.5小时以上，以人工手动为主的筛查检验产能有限，无法有效释放市场潜在需求，优生优育管理、不孕不育干预缺乏早期指征", "A single sample currently takes about 1.5 hours to process, using sperm morphology testing as an example, and patients wait over 2.5 hours from sample submission to results. Manual screening capacity is limited, constraining latent demand and leaving preconception management and infertility intervention without early indicators."],
  ["完整的备孕周期长达3-12个月，生殖健康与目标人群的院外行为、生活方式息息相关，相关机构缺乏平台及工具与目标人群产生互动并进行健康管理", "A full preconception cycle lasts 3-12 months. Reproductive health is closely tied to patients' behavior and lifestyle outside the hospital, yet institutions lack platforms and tools to interact with target users and manage their health."],
  ["由于设备功能受限、试剂种类缺乏，大部分机构无法开展完整的精子精液形态学+功能学（如SCD, SCSA, ROS等）检测，仅形态学分析无法有效提供临床诊断所需的相关结论", "Because equipment functions are limited and reagent options are scarce, most institutions cannot perform complete sperm / semen morphology plus functional testing (such as SCD, SCSA, and ROS). Morphology alone cannot provide the conclusions needed for clinical diagnosis."],
  ["男性生殖健康涉及20项核心相关指标，医疗机构缺乏统一化的患者检验检测数据、图像数据以及病理数据，无法有效对患者的进行管理及临床治疗方案的制定；优质精子的缺乏高性价比、易操作、安全的筛选工具", "Male reproductive health involves 20 core indicators. Medical institutions lack unified patient testing, imaging, and pathology data, limiting patient management and clinical treatment planning. High-quality sperm selection also lacks cost-effective, easy-to-use, and safe tools."],
  ["男性生殖健康领域核心仍存在明确市场机会，完整产业链解决方案提供商可实现明确的产业链协同", "Core market opportunities remain in male reproductive health, and a full value-chain solution provider can create clear industrial synergy"],
  ["精液检测场景中存在明确痛点，当前解决方案不能满足市场需求", "Clear pain points remain in semen-testing workflows, and current solutions cannot meet market needs"],
  ["* 绿色部分为检测环节中的核心步骤", "* Green sections indicate core testing steps"],
  ["精子采样", "Sperm sampling"],
  ["分装存转", "Aliquoting, storage, and transfer"],
  ["染色等预 处理", "Staining and preprocessing"],
  ["显微镜检测", "Microscopy"],
  ["图像采集存储", "Image capture and storage"],
  ["检验检测结论", "Testing conclusion"],
  ["临床诊断结论", "Clinical diagnosis"],
  ["临床治疗", "Clinical treatment"],
  ["院外康复随访", "Out-of-hospital recovery follow-up"],
  ["判断主观性强", "Highly subjective judgment"],
  ["检测准确度低", "Low testing accuracy"],
  ["在大样本量场景中，同批次样本由于操作步骤繁多，单步骤时长过长，可能出现样本染色质量不佳而导致检测不准确的情况", "In high-volume scenarios, many operating steps and long step durations can reduce staining quality within the same batch, leading to inaccurate results"],
  ["检测效率低", "Low testing efficiency"],
  ["在精液预处理环节主要以人工为主，单个样本预处理时间长达1小时。如精子形态单项目检测，中间即涉及20道预处理程序", "Semen preprocessing is mainly manual, and one sample can take up to one hour. A single sperm morphology test alone involves about 20 preprocessing steps"],
  ["显微镜下精子形态分析依赖检验人员肉眼判断，并进行手工计数，单次需判读200个精子形态，受情绪、疲劳程度等影响，容易出现误判和错计", "Microscopic sperm morphology analysis relies on visual judgment and manual counting. Each test requires reading 200 sperm, and fatigue or mood can easily cause misclassification and counting errors"],
  ["临床缺乏有效的精液检测工具", "Clinics lack effective semen-testing tools"],
  ["设备+试剂+软件+平台", "Devices + kits + software + platform"],
  ["朴华生命：打通院内院外检验诊断一体化，引领男性生殖医学智慧诊疗", "Puhua Life integrates in-hospital and out-of-hospital testing and diagnosis, leading intelligent care in male reproductive medicine"],
  ["用\n\n户", "Users"],
  ["院内场景", "In-hospital scenario"],
  ["院外场景", "Out-of-hospital scenario"],
  ["核心医院/精子库", "Core hospitals / sperm banks"],
  ["数据来源", "Data sources"],
  ["检验诊断", "Testing diagnosis"],
  ["临床应用", "Clinical application"],
  ["HIS数据", "HIS data"],
  ["LIS数据", "LIS data"],
  ["PACS数据", "PACS data"],
  ["设备", "HW"],
  ["试剂", "Kits"],
  ["软件", "SW"],
  ["男性生育力SaaS", "Male fertility SaaS"],
  ["辅助生殖", "Assisted reproduction"],
  ["医嘱用药", "Medication orders"],
  ["手术评估", "Surgical evaluation"],
  ["辅助诊疗", "Decision support"],
  ["下级医院", "Lower-tier hospitals"],
  ["云质控", "Cloud QC"],
  ["云检验", "Cloud testing"],
  ["医学路径", "Medical pathway"],
  ["服务平台", "Service platform"],
  ["男性生殖数据库", "Male reproductive database"],
  ["朴华数据平台：国内首个男性生殖医学领域“人工智能+大数据+云实验室平台”", "Puhua Data Platform: China's first AI + big data + cloud laboratory platform for male reproductive medicine"],
  ["联合实验室承接华西二院男科所有院内医疗数据（HIS、LIS、PACS等）的云储存、结构化及医疗大数据应用；\n与华西二院共同探索打通「院内-院外」数据、覆盖「诊前-诊中-诊后」各环节的“男科患者全流程”智慧诊疗管理体系；\n通过“互联网+数字镜检”技术承接华西医联体男科⽣殖医学区域质控项目，建立国内首家“男科检验云实验室”，于2023年5月9日在华西召开全国发布会，正式启动上线。", "The joint laboratory undertakes cloud storage, structuring, and medical big-data applications for all in-hospital andrology data from West China Second University Hospital (HIS, LIS, PACS, etc.).\nTogether with West China Second University Hospital, it explores an intelligent full-process andrology management system connecting in-hospital and out-of-hospital data and covering pre-consultation, in-consultation, and post-consultation care.\nUsing Internet + digital microscopy, it supports the West China medical alliance's regional QC project for andrology and reproductive medicine, establishing China's first andrology testing cloud laboratory. The national launch was held at West China on May 9, 2023."],
  ["医联体医院男性生殖科\t周边中小社区卫生中心", "Male reproductive departments in medical-alliance hospitals\tNearby small and mid-sized community health centers"],
  ["合作医院男科生殖中⼼", "Partner hospital andrology / reproductive centers"],
  ["中心（签约）临床医师\nMDT多学科会诊医⽣", "Center-contracted clinicians\nMDT consultation physicians"],
  ["云试验室（云存储、云检测、云辅诊、云质控）", "Cloud laboratory (cloud storage, testing, decision support, and QC)"],
  ["⼤数据管理中心\n区域质控中心\n临床医学中心\n培训认证中心", "Big data management center\nRegional QC center\nClinical medicine center\nTraining and certification center"],
  ["国内著名专家 全球男科医⽣", "Renowned domestic experts and global andrology physicians"],
  ["朴华生命：打造男科智检平台，提供全自动化检测方案", "Puhua Life builds an intelligent andrology testing platform with fully automated testing solutions"],
  ["朴华男科智检平台整合完善的检测设备，高效的信息系统，敏捷的售后服务，结合大数据、人工智能等技术，为实验室管理提供全新的自动化、智能化体验。", "Puhua's intelligent andrology testing platform integrates complete testing equipment, efficient information systems, and agile after-sales service. Combined with big data and AI, it brings laboratories a new automated and intelligent management experience."],
  ["集casa常规检测为一体", "Integrated CASA routine testing"],
  ["“一键式”完成理学性质及动力学分析7大检测步骤（自动上样，检测颜色、粘度、PH、体积、精子浓度，活力等级、液化时间）", "One-click completion of seven physical-property and motility-analysis steps: automatic loading, color, viscosity, pH, volume, sperm concentration, motility grade, and liquefaction time"],
  ["集男科染色镜检为一体", "Integrated andrology staining microscopy"],
  ["搭载人工智能引擎 GeniConvo™高效提升精子检测效率；清晰捕捉，精准分类，输出均质化检验报告；智能审核，自动复检，完善标准化检测", "Equipped with the GeniConvo(TM) AI engine to improve sperm-testing efficiency; clear capture, accurate classification, standardized reports, intelligent review, automatic retesting, and standardized testing"],
  ["全自动CASA\n检测平台", "Fully Automated CASA\nTesting Platform"],
  ["全自动\n镜检平台", "Fully Automated\nMicroscopy Platform"],
  ["全自动\n流式检测平台", "Fully Automated\nFlow Testing Platform"],
  ["集流式功能检测为一体", "Integrated flow-based functional testing"],
  ["采用人工智能判定圈定细胞，解决临床老师流式仪器上手难，划门标准不一的问题。可批量导入数据，处理数据", "Uses AI to identify and gate cells, solving the difficulty of learning flow instruments and inconsistent gating standards. Supports batch data import and processing."],
  ["朴华男科智检实验室建设探索，以全面的整体方案助力男科检验发展", "Puhua's intelligent andrology laboratory model supports andrology testing with a comprehensive solution"],
  ["朴华设备：全场景的完整硬件解决方案，提升相关机构的精液检测能力", "Puhua Equipment: full-scenario hardware solutions that improve semen-testing capacity"],
  ["基础信息", "Basic information"],
  ["采用侵染法，可对推好晾干后的精液玻片进行全自动染色，具有操作简单、速度快、通量高、染色一致性好、自动化程度高的特点，适用于WHO推荐的多种染色方法", "Using an immersion staining method, it automatically stains prepared and dried semen slides. It is easy to operate, fast, high-throughput, highly consistent, and highly automated, and supports multiple WHO-recommended staining methods."],
  ["全自动染色仪", "Fully Automated Stainer"],
  ["应用于精子染色质结构形态染色图像的自动采集和处理的仪器，具备图像的自动采集和辅助分析功能，即填装样本载玻片后仪器自动采集图像和处理图像，单次样本最大处理量为35个。图像采集和处理独立并行，缩短样本的检测时间", "An instrument for automatic capture and processing of stained sperm chromatin morphology images. After sample slides are loaded, it automatically captures and processes images with auxiliary analysis; one run handles up to 35 samples. Image acquisition and processing run independently in parallel, shortening testing time."],
  ["精子质量\n分析仪", "Sperm Quality\nAnalyzer"],
  ["“极简版”精子质量\n分析仪", "Lite Sperm Quality\nAnalyzer"],
  ["适用范围", "Applications"],
  ["产品特点", "Product features"],
  ["精子形态、精子DNA完整性、精子核成熟度染色", "Sperm morphology, DNA integrity, and nuclear maturity staining"],
  ["全自动连续染色，一次性可染48-96张玻片，整个染色过程无需人工干预\n搭载全自动机械臂、机械抓手\n可设置不同染色程序，可自行设置不同的染色步骤、时长、冲洗时间和次数\n采用风机风干，噪音、风压、风流量、风温度可控\n有加热试验缸，缸体加热时间、加热温度可控\n内置紫外灯，可对仪器内进行消毒杀菌", "Fully automated continuous staining; stains 48-96 slides per run with no manual intervention\nEquipped with automated robotic arms and grippers\nCustomizable staining programs, steps, durations, washing time, and cycles\nFan drying with controllable noise, pressure, airflow, and temperature\nHeated test tanks with controllable heating time and temperature\nBuilt-in UV lamp for instrument disinfection"],
  ["基于精子染色质扩散（SCD）法，适用于精子图像的采集和染色质结构损伤率（DFI）的分析", "Based on the sperm chromatin dispersion (SCD) method; used for sperm image acquisition and DFI analysis of chromatin-structure damage"],
  ["一键完成全部操作，实现“无人”检测\n单个样本采集分析时间为90秒\n高通量片仓，可同时容纳35个样本\n自动扫描二维码识别样本信息\n高清镜头自动聚焦，自动采集样本图片\n采图模式自动切换，满足低浓度精子样本", "One-click operation enables unattended testing\n90 seconds for one sample acquisition and analysis\nHigh-throughput slide magazine holds 35 samples\nAutomatically scans QR codes to identify sample information\nHD lens autofocuses and captures sample images automatically\nAutomatic image-mode switching for low-concentration sperm samples"],
  ["核心场景", "Core scenarios"],
  ["大型精子库", "Large sperm banks"],
  ["辅助生殖中心", "Assisted reproduction centers"],
  ["具备采集图像和辅助分析功能，图像采集和处理分析同时进行，自动识别精子，准确分析结果。具有操作简单、分析快速的特点。", "Supports image acquisition and auxiliary analysis, with acquisition and processing running simultaneously. It automatically identifies sperm and accurately analyzes results, offering simple operation and fast analysis."],
  ["精子形态、精子DNA完整性、精子核成熟度分析", "Sperm morphology, DNA integrity, and nuclear maturity analysis"],
  ["操作简单\nDFI检测快速，单个样本分析时间小于20s\n形态辅助分析头部、中段、尾部状态，提供20个以上参数\n全国首创核成熟度辅助分析系统\n采图模式手动进行，满足不同类型精子样本", "Simple operation\nFast DFI testing; <20 seconds per sample\nMorphology support for head, midpiece, and tail status with 20+ parameters\nChina's first auxiliary nuclear maturity analysis system\nManual image mode supports different sperm sample types"],
  ["中小型男科实验室", "Small and mid-sized andrology labs"],
  ["朴华设备：全自动精子质量分析仪HS-9000全面超越国内同行业水准", "Puhua Equipment: HS-9000 fully automated sperm quality analyzer exceeds domestic industry benchmarks"],
  ["朴华自主研发的全自动精子质量分析仪HS-9000，主要应用于精子图片的自动化分析，全面超越国内同行业水准且部分性能指标达到国际领先水平，获得多项发明专利，于2023年9月完成二类医疗器械认证，目前该技术已纳入国家卫生健康技术推广遴选优质项目，由国家卫生健康委流动人口服务中心主办，中国民族卫生协会推广。由华西医院做背书，获2022上半年四川大学华西第二医院唯一一项创新型新技术。", "Puhua's self-developed HS-9000 fully automated sperm quality analyzer is mainly used for automated sperm-image analysis. It exceeds domestic benchmarks and reaches international-leading levels on selected performance indicators. It has received multiple invention patents and completed Class II medical-device certification in September 2023. The technology has been selected as a quality project for national health technology promotion, sponsored by the National Health Commission's Floating Population Service Center and promoted by the Chinese Association of Ethnic Medicine. Endorsed by West China Hospital, it was the only innovative new technology recognized by Sichuan University West China Second Hospital in H1 2022."],
  ["川械注准2023220282\n实现全自动智能化操作，检测快速、结果准确", "Sichuan Medical Device Registration 2023220282\nFully automated intelligent operation, fast testing, accurate results"],
  ["通量高", "High throughput"],
  ["双片仓，一次处理70个样本，\n支持多样本混检", "Dual slide magazines process 70 samples per run\nSupports mixed multi-sample testing"],
  ["自动化程度高", "High automation"],
  ["自动进样、自动滴油、自动切换镜头、自动聚焦拍照、自动分析、自动生成检测报告。", "Automatic sample loading, oil dropping, lens switching, autofocus imaging, analysis, and report generation."],
  ["功能多样化", "Multi-functional"],
  ["集成多种检测分析指标：形态、核蛋白成熟度、DFI、存活率等。", "Integrates multiple testing indicators: morphology, nuclear protein maturity, DFI, survival rate, etc."],
  ["朴华设备：半自动精子质量分析仪HS-3000", "Puhua Equipment: HS-3000 semi-automated sperm quality analyzer"],
  ["为了更适配中小型医院，满足临床需求，完善公司的产品线，我们研发了半自动精子质量分析仪HS-3000，主要应用于精子图片的形态分析、casa分析、存活率分析等，已在2024年完成二类医疗器械注册", "To better serve small and mid-sized hospitals, meet clinical needs, and complete the product line, Puhua developed the HS-3000 semi-automated sperm quality analyzer. It is mainly used for sperm-image morphology analysis, CASA analysis, and survival-rate analysis, and completed Class II medical-device registration in 2024."],
  ["半自动智能化操作，更适配中小型医院\n检测快速、结果准确", "Semi-automated intelligent operation for small and mid-sized hospitals\nFast testing and accurate results"],
  ["通量", "Throughput"],
  ["可一次性检测1-3个样本，支持多点采集", "Tests 1-3 samples per run and supports multi-point acquisition"],
  ["自动化程度", "Automation level"],
  ["自动聚焦拍照、自动分析", "Autofocus imaging and automatic analysis"],
  ["功能多样", "Multiple functions"],
  ["已集成形态分析、DNA碎片分析、核成熟度分析等AI辅助分析软件", "Integrated AI-assisted software for morphology, DNA fragmentation, and nuclear maturity analysis"],
  ["朴华在研设备：全自动精子CASA工作站HS-6000", "Puhua Pipeline Equipment: HS-6000 fully automated sperm CASA workstation"],
  ["集casa常规检测为一体，极大的解决临床检测人员的劳动力，增加科室产能。AI加持，可智能判断精子凝集情况，识别精子运动轨迹并提供彩色轨迹标识辅助分析。高清成像技术，可10X和20X物镜自动切换，拍摄高质量精子图像和运动视频。。", "Integrated CASA routine testing greatly reduces labor for clinical testing staff and expands department capacity. With AI support, it intelligently evaluates sperm agglutination, identifies sperm motion trajectories, and provides color-tracked assistance. HD imaging automatically switches between 10x and 20x objectives to capture high-quality sperm images and videos."],
  ["自动完成上样，检测颜色、粘度、PH和体积\n自动计算精子数量、浓度，分析精子活力等级\n智能判定精子凝集，自动判断精液液化时间\n“一键式”完成理学性质及动力学分析7大检测步骤\n 流水线操作，最大可检测25例样本", "Automatically loads samples and tests color, viscosity, pH, and volume\nAutomatically calculates sperm count and concentration and analyzes motility grade\nIntelligently determines sperm agglutination and semen liquefaction time\nOne-click completion of seven physical-property and motility-analysis steps\nPipeline operation supports up to 25 samples"],
  ["HS-5000是朴华公司全自动精子质量分析仪HS-9000之后又一款重量级产品，该款产品具备HS-9000的所有功能，成本更低；高通量，新增了恒温控制，具备CASA检测能力；与HS-3000、9000形成了高中低搭配。适用于不同医院/研究机构的使用场景。搭载人工智能分析引擎，高效提升精子识别与检测分析能力，为临床检验提供辅助诊断，预计2026年取得II类注册证。", "HS-5000 is another major product after Puhua's HS-9000 fully automated sperm quality analyzer. It includes all HS-9000 functions at lower cost, offers high throughput, adds temperature control, and supports CASA testing. Together with HS-3000 and HS-9000, it forms a high / mid / low product matrix for different hospital and research scenarios. Equipped with an AI analysis engine, it improves sperm identification and testing-analysis capability and provides auxiliary diagnosis for clinical testing. Class II registration is expected in 2026."],
  ["自动完成上样，对焦、滴油、检测/分析，自动还片\n具备：CASA、形态、存活率、DFI、核成熟度等分析检测\n智能恒温控制系统，提升精子活力、运动参数分析结果\n“一键式”自动完成精子样本检测、报告输出\n最大可检测20例样本", "Automatically loads, focuses, drops oil, tests / analyzes, and returns slides\nSupports CASA, morphology, survival rate, DFI, nuclear maturity, and other analyses\nIntelligent temperature control improves sperm motility and motion-parameter analysis\nOne-click sperm sample testing and report output\nTests up to 20 samples"],
  ["朴华在研设备：全自动精子质量分析工作站HS-5000", "Puhua Pipeline Equipment: HS-5000 fully automated sperm quality analysis workstation"],
  ["朴华AI辅助系统：搭载人工智能引擎 GeniConvo™高效提升精子检测效率", "Puhua AI-Assisted System: GeniConvo(TM) AI engine sharply improves sperm-testing efficiency"],
  ["*搭载⼈工智能引擎 GeniConvo™", "* Equipped with the GeniConvo(TM) AI engine"],
  ["功能模块", "Functional modules"],
  ["报告生成打印", "Report generation and printing"],
  ["辅助分析项目", "Assisted analysis items"],
  ["自动识别精子", "Automatic sperm recognition"],
  ["自动标注参数", "Automatic parameter annotation"],
  ["精子形态辅助分析", "Assisted sperm morphology analysis"],
  ["精子DFI辅助分析", "Assisted sperm DFI analysis"],
  ["核成熟度辅助分析", "Assisted nuclear maturity analysis"],
  ["30余项细胞亚结构识别", "Recognition of 30+ cellular substructures"],
  ["精子活力辅助分析", "Assisted sperm motility analysis"],
  ["基于卷积神经网络深度学习算法的细胞微结构识别引擎”——GeniConvo，有超过80层隐藏层和上千个神经元特征，每一个模型的成长至少还需要历经数十万个高质量单指标样本的标注训练及回归验证，问题分门别类转化处理，持续优化机器模型的数据挖掘能力、自主深度学习能力、抗干扰能力等，帮助模型成长直至定型。\n\n数据库通过与国内多家大型权威医疗机构和辅助生殖中心达成合作，定向收集真实世界的男性患者精子检测样本，目前已有300万例高质量单指标样本。", "GeniConvo is a cellular microstructure recognition engine based on convolutional neural-network deep-learning algorithms. It contains more than 80 hidden layers and thousands of neuron features. Each model requires hundreds of thousands of high-quality single-indicator samples for annotation, training, and regression validation. By categorizing and transforming problems, it continuously improves data mining, autonomous deep learning, and anti-interference capabilities until the model matures.\n\nThrough partnerships with multiple large authoritative medical institutions and assisted reproduction centers in China, the database collects real-world sperm-testing samples from male patients and now contains 3 million high-quality single-indicator samples."],
  ["朴华软件平台：搭载人工智能引擎 GeniConvo™高效提升精子检测效率", "Puhua Software Platform: GeniConvo(TM) AI engine sharply improves sperm-testing efficiency"],
  ["精子DNA碎片率分析软件\n川械注准20222210003", "Sperm DNA Fragmentation Analysis Software\nSichuan Registration 20222210003"],
  ["精子DFI自动分析系统采用卷积神经网络算法对精子图像进行自动识别和客观评估精子染色质结构形态损伤率（DFI）状态", "The automatic sperm DFI analysis system uses convolutional neural-network algorithms to recognize sperm images and objectively evaluate chromatin-structure damage (DFI)."],
  ["图片分析界面", "Image analysis interface"],
  ["基于染色质扩散SCD法，项目开展硬件成本低，检测结果可视话程度高\n10倍镜视野下自动分析精子及光晕情况\n自动识别精子，具有较高的识别率\n自动计算，显示检测过程中精子及晕轮的各项参数\n并判断是否异常\n支持计算机分析人工干预\n单样本检测400个精子小于60s \n采集与分析同时进行，结果实时显示", "Based on the SCD chromatin dispersion method; low hardware cost and highly visual results\nAutomatically analyzes sperm and halos under 10x view\nAutomatically recognizes sperm with high recognition rate\nAutomatically calculates and displays sperm and halo parameters during testing\nDetermines whether abnormalities are present\nSupports computer analysis with manual intervention\nTests 400 sperm in <60s per sample\nAcquisition and analysis run simultaneously; results display in real time"],
  ["精子形态分析软件\n川械注准20222210001", "Sperm Morphology Analysis Software\nSichuan Registration 20222210001"],
  ["精子形态自动分析系统基于巴氏染色法， 采用卷积神经网络算法对精子图像进行自动识别和客观评估精子形态状态", "The automatic sperm morphology analysis system is based on Papanicolaou staining and uses convolutional neural-network algorithms to recognize sperm images and objectively evaluate morphology."],
  ["100倍镜视野下自动识别分析精子形态\n采集与分析同时进行，结果实时显示 \n自动识别精子，判读精子头部、顶体、中段，尾部状态", "Automatically recognizes and analyzes sperm morphology under 100x view\nAcquisition and analysis run simultaneously; results display in real time\nAutomatically recognizes sperm and reads head, acrosome, midpiece, and tail status"],
  ["单样本检测200个精子小于2min \n支持计算机分析人工干预\n报告中自动自动显示各缺陷类型详细比例", "Tests 200 sperm in <2 min per sample\nSupports computer analysis with manual intervention\nAutomatically shows detailed proportions of defect types in reports"],
  ["基于苯胺蓝伊红法，项目开展硬件成本低，检测结果可视话程度高\n100倍镜视野下自动分析精子核颜色\n自动识别精子，具有较高的识别率\n支持计算机分析人工干预\n单样本检测200个精子小于2min\n采集与分析同时进行，结果实时显示", "Based on aniline blue-eosin staining; low hardware cost and highly visual results\nAutomatically analyzes sperm nuclear color under 100x view\nAutomatically recognizes sperm with high recognition rate\nSupports computer analysis with manual intervention\nTests 200 sperm in <2 min per sample\nAcquisition and analysis run simultaneously; results display in real time"],
  ["精子核蛋白成熟度分析软件\n川械注准20222210002", "Sperm Nuclear Protein Maturity Analysis Software\nSichuan Registration 20222210002"],
  ["精子质量分析软件\nSQ-1000（川械注准20232210281）", "Sperm Quality Analysis Software\nSQ-1000 (Sichuan Registration 20232210281)"],
  ["集合精子活力分析、精子形态分析、精子核蛋白成熟度分析、精子DNA碎片率分析等功能，均采用卷积神经网络算法自动采集视频、图片，分析精子各项数据", "Integrates sperm motility, morphology, nuclear protein maturity, DNA fragmentation, and other functions. It uses convolutional neural-network algorithms to automatically capture videos / images and analyze sperm data."],
  ["自动采集精子活力视频\n精子类型自动分别，准确性高\n精子运动数据和运动轨迹自动识别，分析快速\n精子活力浓度自动标注\n报告生成打印", "Automatically captures sperm motility videos\nAutomatically differentiates sperm types with high accuracy\nAutomatically identifies sperm motion data and trajectories for fast analysis\nAutomatically annotates sperm motility and concentration\nGenerates and prints reports"],
  ["精子存活率分析软件\nSQ-300", "Sperm Survival Rate Analysis Software\nSQ-300"],
  ["精子存活率自动分析系统采用卷积神经网络算法对精子图像进行自动识别和客观评估精子死活状态", "The automatic sperm survival-rate analysis system uses convolutional neural-network algorithms to recognize sperm images and objectively assess live / dead status."],
  ["基于伊红-苯胺黑染色法，项目开展硬件成本低，检测结果可视化程度高\n100倍镜视野下自动分析精子死活情况\n自动识别精子，具有较高的识别率\n支持计算机分析人工干预\n单样本检测400个精子小于60s \n采集与分析同时进行，结果实时显示", "Based on eosin-aniline black staining; low hardware cost and highly visual results\nAutomatically analyzes live / dead sperm under 100x view\nAutomatically recognizes sperm with high recognition rate\nSupports computer analysis with manual intervention\nTests 400 sperm in <60s per sample\nAcquisition and analysis run simultaneously; results display in real time"],
  ["精子CASA分析软件\nSQ-200", "Sperm CASA Analysis Software\nSQ-200"],
  ["精子浓度活力分析采用卷积神经网络算法采集视频、图片，进行自动识别和分析精子各项数据：\n精子数目分析（A类、B类、C类、D类）；\n精子活力分析（A类、B、C类、D类、A+B、精子总活力）；\n精子浓度分析（A类、B类、C类、D类、A+B、精子总浓度）", "Sperm concentration and motility analysis uses convolutional neural-network algorithms to capture videos and images and automatically recognize and analyze sperm data:\nSperm count analysis (Class A, B, C, D);\nSperm motility analysis (Class A, B, C, D, A+B, total motility);\nSperm concentration analysis (Class A, B, C, D, A+B, total concentration)."],
  ["朴华辅助软件:精子流式自动分析软件", "Puhua Auxiliary Software: automatic sperm flow-cytometry analysis software"],
  ["可批量导入数据，处理数据\n自动生成报告\n支持不同品牌流式设备，不受电压调节影响\n采用人工智能判定圈定细胞，解决临床老师划门标准不一的问题\n支持两种模式自动划门，圈定细胞，提升分析准确度", "Batch imports and processes data\nAutomatically generates reports\nSupports flow-cytometry devices from different brands without being affected by voltage adjustment\nUses AI to identify and gate cells, solving inconsistent clinical gating standards\nSupports two automatic gating modes to improve analysis accuracy"],
  ["朴华试剂：基于临床所需的检测项目提供完整的试剂解决方案", "Puhua Reagents: complete reagent solutions for clinically required testing items"],
  ["基础检测", "Test\nSet"],
  ["辅助生殖", "Assisted reproduction"],
  ["朴华生命在售自研试剂", "Puhua Life self-developed reagents on sale"],
  ["朴华生命在售自研试剂及医疗器械", "Puhua Life self-developed reagents and medical devices on sale"],
  ["精子制备的质量是对后续步骤成功率的保障", "Sperm preparation quality underpins success in subsequent steps"],
  ["精子优选背景：试管婴儿技术现状", "Sperm selection background: current state of IVF technology"],
  ["目前精子优选方法", "Current sperm selection methods"],
  ["不能分离到高质量的精子", "Unable to isolate high-quality sperm"],
  ["精子回收率低、 不适合重度少弱精的患者", "Low sperm recovery rate; unsuitable for patients with severe oligoasthenospermia"],
  ["多次离心对精子造成机械性损伤， 离心过程中产生过氧化物，影响精子DNA完整性", "Repeated centrifugation causes mechanical sperm damage and produces peroxides that affect sperm DNA integrity"],
  ["朴华辅助生殖：精子优选微流控设备研发完成，向辅助生殖市场迈进", "Puhua Assisted Reproduction: sperm selection microfluidic device completed, entering the ART market"],
  ["自然受精过程中，精子需要克服一系列解剖屏障，通过“微通道”进行迁移，朴华微流控精子分选芯片系统中嵌入了高分子滤膜，通过模拟精子通过“微通道”自然迁移这一过程，设计了这种空间受限式微流体精子优选芯片系统。替代传统精子优选方式，成功筛选出形态更好、存活率更高、活力更好、DNA 结构更完整的精子。", "During natural fertilization, sperm must overcome anatomical barriers and migrate through microchannels. Puhua's microfluidic sperm-sorting chip embeds a polymer membrane and simulates the natural migration of sperm through microchannels, creating a spatially constrained microfluidic sperm-selection system. It replaces traditional selection methods and successfully selects sperm with better morphology, higher survival, stronger motility, and more complete DNA structure."],
  ["提升精子DNA完整性", "Improves sperm DNA integrity"],
  ["提升精子活力", "Improves sperm motility"],
  ["提升精子形态", "Improves sperm morphology"],
  ["提升精子存活率", "Improves sperm survival rate"],
  ["精液在8um孔径的高分子滤膜下被注入", "Semen is injected beneath an 8 um-pore polymer membrane"],
  ["质量更高精子向上通过滤膜被选出", "Higher-quality sperm swim upward through the membrane and are selected"],
  ["始于阴道，经过子宫，结束于输卵管，精子迁移通过如天然海绵的\"微通道\"", "Starting from the vagina, passing through the uterus, and ending in the fallopian tube, sperm migrate through sponge-like natural microchannels"],
  ["朴华辅助生殖：精子凋亡细胞磁性分选试剂盒（在研）", "Puhua Assisted Reproduction: apoptotic sperm magnetic separation kit (in development)"],
  ["精子细胞凋亡后的变化：磷脂酰丝氨酸外翻、线粒体膜电位变化、遗传物质变化（如DNA片段化、染色体数目异常）\n临床现象\n➢ 在不育男性和精索静脉曲张患者中凋亡精子比例明显高           ➢ 导致体内/体外受精失败，辅助生殖成功率低\n➢ 与囊胚发育率低（BDR）、受孕率低（PR）和反复流产（RPL）都有一定的关联  ➢ 受精和受孕率明显降低\nDGC和Annexin V磁珠*结合使用比只操作DGC有更高的受孕率\n• 提高精子活力和运动性   • 提高体内/体外受孕率", "Changes after sperm apoptosis: phosphatidylserine externalization, mitochondrial membrane-potential changes, and genetic-material changes such as DNA fragmentation or chromosomal abnormalities.\nClinical observations\n- Apoptotic sperm ratios are significantly higher in infertile men and varicocele patients; this can cause in vivo / in vitro fertilization failure and lower ART success rates.\n- Associated with lower blastocyst development rate (BDR), pregnancy rate (PR), recurrent pregnancy loss (RPL), and lower fertilization / conception rates.\nDGC combined with Annexin V magnetic beads* produces a higher pregnancy rate than DGC alone.\n- Improves sperm motility and movement\n- Improves in vivo / in vitro pregnancy rates"],
  ["• 原理基于Annexin V结合凋亡细胞上外翻的PS – 阴性分选\n• 可从新鲜、冻存或其它方法制备的精液标本中去除凋亡的精子", "- Principle: Annexin V binds externalized PS on apoptotic cells for negative selection\n- Removes apoptotic sperm from fresh, frozen, or otherwise prepared semen specimens"],
  ["• 共196对夫妇进行卵胞浆内单精子注射治疗（ICSI）\n• 实验组 (122) DGC + Annexin V 磁珠* VS 对照组 (74) DGC\n• 实验组比对照组具有更高的卵裂率和受孕率", "- 196 couples underwent ICSI treatment\n- Experimental group (122): DGC + Annexin V magnetic beads* vs. control group (74): DGC\n- The experimental group showed higher cleavage and pregnancy rates"],
  ["朴华辅助生殖：替代透明带筛选--精子ZP蛋白磁性分选试剂盒（在研）", "Puhua Assisted Reproduction: sperm ZP protein magnetic separation kit replacing zona pellucida screening (in development)"],
  ["精子与透明带结合是评价精卵结合启动受精的第一个关键步骤，也是临床分选精子的最终解决方案。在众多实验结果表明，半透明带结合实验具有高度的敏感性和特异性，可以成功的鉴别男性患者的受精率，有效的预测IVF妊娠结局。但是透明带难以获取，造成临床无法大规模使用半透明带结合实验应用于辅助生殖。\n    朴华精子ZP蛋白磁性分选试剂盒表达特定透明带蛋白，结合磁性分选技术，替代原有临床透明带筛选，筛选出形态更好、DNA 结构更完整的精子，提高临床胚胎的着床率及受孕率。", "Sperm binding to the zona pellucida is the first key step in evaluating sperm-egg binding and fertilization initiation, and is a final clinical solution for sperm selection. Numerous studies show that hemizona binding tests have high sensitivity and specificity, can identify fertilization rates in male patients, and can predict IVF pregnancy outcomes. However, zona pellucida is difficult to obtain, preventing large-scale clinical use in assisted reproduction.\nPuhua's sperm ZP protein magnetic separation kit expresses specific zona pellucida proteins and combines them with magnetic separation to replace conventional clinical zona screening. It selects sperm with better morphology and more complete DNA structure, improving embryo implantation and pregnancy rates."],
  ["样本准备\n\n用Wash Buffer  预处理精液样本，调整终浓度到1*105/ml", "Sample preparation\n\nPretreat semen sample with Wash Buffer and adjust final concentration to 1*10^5/ml"],
  ["加入ZP2磁珠\n\n将处理好的样本与ZP磁珠溶液混匀。", "Add ZP2 magnetic beads\n\nMix the processed sample with the ZP bead solution."],
  ["获得优质精子\n\n用移液枪反复吸打几次，磁柱吸附后，取上清，得到优质精子，可用于辅助生殖。", "Obtain high-quality sperm\n\nPipette up and down several times. After magnetic-column adsorption, collect the supernatant to obtain high-quality sperm for ART."],
  ["磁珠分选\n\n磁柱吸附后，小心去除上清，用Binding Buffer重悬，用移液枪反复吸打几次，磁柱吸附后，取上清。", "Magnetic bead separation\n\nAfter magnetic-column adsorption, carefully remove the supernatant, resuspend with Binding Buffer, pipette several times, adsorb again, and collect the supernatant."],
  ["ZP2磁珠捕获\n\n放于37摄氏度培养箱（5 % CO2）孵育30 min", "ZP2 bead capture\n\nIncubate in a 37 C incubator (5% CO2) for 30 min"],
  ["精子表面ZP2蛋白在精卵结合过程中发挥决定性作用", "ZP2 protein on the sperm surface plays a decisive role in sperm-egg binding"],
  ["朴华家庭医疗健康：提供男性生殖领域全生命周期的家庭医疗健康服物（在研）", "Puhua Home Healthcare: full-lifecycle home medical and health services for male reproduction (in development)"],
  ["联合四川大学华西医院，结合大数据平台，推出朴华家庭自检产品，朴华家庭自检产品均通过四川大学华西第二医院生殖男科完整、系统的检测、比对，具有较高的检测准确性和可靠性。\n智能管家\n个性化病症康复计划，健康数据监测管理，医疗级的健康指导及陪伴\n在线咨询\n在线医疗健康咨询服务，随时随地沟通，答疑解惑\n居家快检（多种快检产品）\n便携式精液检测硬件，在居家场景提供精液检测服务，依托大数据分析技术，检测精子各类指标。", "In partnership with Sichuan University West China Hospital and supported by the big-data platform, Puhua is launching home self-testing products. These products have undergone complete and systematic testing and comparison by the Reproductive Andrology Department of Sichuan University West China Second Hospital, showing high accuracy and reliability.\nSmart health steward\nPersonalized recovery plans, health-data monitoring, and medical-grade guidance and companionship\nOnline consultation\nOnline health consultation anytime, anywhere\nHome rapid testing (multiple products)\nPortable semen-testing hardware provides home semen testing, using big-data analysis to assess sperm indicators."],
  ["朴华动物检测：为动物的繁殖和物种保护提供新的方案", "Puhua Animal Testing: new solutions for animal breeding and species conservation"],
  ["朴华科技牵手中国大熊猫保护研究中心通过基于人工智能的精子质量检测与分析技术，我们能够更精准地评估大熊猫精子的活力、形态、浓度及功能完整性，为野生动物保护项目中濒危物种的人工授精提供科学依据，有效提升繁殖成功率，助力种群恢复。", "Puhua Technology has partnered with the China Conservation and Research Center for the Giant Panda. Using AI-based sperm quality testing and analysis, we can more accurately evaluate panda sperm motility, morphology, concentration, and functional integrity, providing scientific evidence for artificial insemination of endangered species in wildlife conservation, improving breeding success rates, and supporting population recovery."],
  ["产线规划：可持续发展的产线规划，确保公司持续发展", "Product Pipeline: sustainable pipeline planning to ensure continued company growth"],
  ["男科智检平台", "Intelligent Andrology Testing Platform"],
  ["家庭医疗健康", "Home healthcare"],
  ["精子质量分析仪HS-9000/3000\n精子质量分析软件\n精子全自动染色仪\n精子活性氧检测仪\n全自动CASA工作站HS-6000\n精子功能性检测类试剂盒\n男科检验云实验室", "Sperm Quality Analyzer HS-9000 / HS-3000\nSperm Quality Analysis Software\nFully Automated Sperm Stainer\nSperm ROS Analyzer\nFully Automated CASA Workstation HS-6000\nSperm Functional Testing Kits\nAndrology Testing Cloud Lab"],
  ["微流控精子筛选器\n凋亡精子磁性分选（检测）试剂盒\n精子ZP蛋白磁性分选（检测）试剂盒", "Microfluidic sperm selector\nApoptotic sperm magnetic separation / testing kit\nSperm ZP protein magnetic separation / testing kit"],
  ["精子质量分析仪（家用）\n家庭精液浓活检测试剂盒\n男性健康服务", "Sperm quality analyzer (home use)\nHome semen concentration and motility test kit\nMen's health services"],
  ["精子体外诊断产品不断创新、逐步向生殖市场以及家用市场迈进，丰富公司产线", "Continuous innovation in sperm IVD products is expanding the pipeline into reproductive medicine and home-use markets"],
  ["产线规划", "Product pipeline"],
  ["以全面的整体方案助力男科检验发展，推动男科检验的标准化建设", "A comprehensive solution supports andrology testing and promotes standardized development"],
  ["精益化效率提升", "Lean efficiency improvement"],
  ["智能化学科建设", "Intelligent specialty development"],
  ["创新化融合发展", "Innovative integrated development"],
  ["全面整合男科实验室三大专业检测平台，实现男科实验室智能化流水线检测", "Fully integrates three professional andrology testing platforms to enable intelligent laboratory-line testing"],
  ["清晰捕捉，精准分类，输出均质化检验报告；智能审核，人工复检，完善标准化检测；专家智慧，便捷共享，助力人员专业提升", "Clear capture and precise classification produce standardized testing reports; intelligent review and manual recheck improve standardized testing; expert knowledge is easily shared to support staff development"],
  ["跨学科数据融合发展，助力精准诊疗；跨院区平台管理，实现TAT高效管控", "Cross-disciplinary data integration supports precision diagnosis and treatment; cross-campus platform management enables efficient TAT control"],
  ["朴华生命：推动男科检验的标准化建设", "Puhua Life: promoting standardization in andrology testing"],
  ["产研策略", "Product-R&D Strategy"],
  ["挖掘应用需求\n\n发现新研发方向", "Explore application needs\n\nIdentify new R&D directions"],
  ["临床需求", "Clinical needs"],
  ["与临床适配性更高\n全自动染色仪\n精子活性氧检测试剂盒\n精子质量分析仪HS-9000\n全自动CASA工作站HS-6000\n...", "Higher clinical fit\nFully automated stainer\nSperm ROS testing kit\nSperm Quality Analyzer HS-9000\nFully Automated CASA Workstation HS-6000\n..."],
  ["研发新技术、新指标\n四川大学华西第二医院-精子云检测分析平台\n锦欣生殖集团-西囡医院-精子磁性分选试剂盒、精子受精潜能预测模型、精子微流控筛选器\n中国大熊猫保护研究中心-大熊猫精子质量分析", "Develop new technologies and indicators\nSichuan University West China Second Hospital - Sperm Cloud Testing and Analysis Platform\nJinxin Fertility Group / Xinan Hospital - sperm magnetic separation kit, sperm fertilization-potential prediction model, sperm microfluidic selector\nChina Conservation and Research Center for the Giant Panda - panda sperm quality analysis"],
  ["合作研发", "Collaborative R&D"],
  ["从实际需求中来，到临床应用中去，产品的临床需求-研发-临床应用形成闭环，构建技术壁垒", "From real needs to clinical application: clinical demand, R&D, and clinical use form a closed loop and build technical barriers"],
  ["可持续发展的产线规划，确保公司持续发展", "Sustainable pipeline planning ensures continued company growth"],
  ["产品设计开发", "Product design and development"],
  ["注册检验", "Registration testing"],
  ["临床评价", "Clinical evaluation"],
  ["销售", "Sales"],
  ["图例：", "Legend:"],
  ["证照获取", "Certification obtained"],
  ["二类证", "Class II certificate"],
  ["一类证", "Class I certificate"],
  ["完整解决方案可带来多元化的收入来源", "A complete solution creates diversified revenue sources"],
  ["男科云实验室", "Cloud Lab"],
  ["AI软件", "AI SW"],
  ["生育力大数据SaaS平台", "Fertility big-data SaaS platform"],
  ["云检测", "Cloud testing"],
  ["云学院", "Cloud academy"],
  ["在线问诊", "Online consultation"],
  ["药品/保健品", "Drugs / supplements"],
  ["商业保险", "Commercial insurance"],
  ["智能硬件（家庭自测）", "Smart hardware (home self-test)"],
  ["自上往下，朴华已建立覆盖全国的To B销售网络快速入院，构建壁垒", "Top-down, Puhua has built a nationwide B2B sales network to enter hospitals quickly and build barriers"],
  ["销售策略", "Sales strategy"],
  ["树立核心产品标的，通过学术推广等方式建立行业标准", "Position flagship products and build industry standards through academic promotion"],
  ["打造行业标准", "Build industry standards"],
  ["联动多方资源，广泛拓展合作伙伴，通过合作伙伴打通腰部市场", "Coordinate multi-party resources and broaden partnerships to open the mid-tier market"],
  ["打通腰部市场", "Open the mid-tier market"],
  ["打造产品分层，支持快速检验、大样本高通量检验，细分市场逐一击破", "Create product tiers for rapid testing and high-throughput large-sample testing, then break through segment by segment"],
  ["击破细分市场", "Break through segments"],
  ["朴华生命组织架构", "Puhua Life Organization Structure"],
  ["朴华生命团队兼具“技术创新+模式创新”复合型基因", "Puhua Life's team combines technology innovation and business-model innovation"],
  ["周宏峰 博士\n董事长&CEO", "Dr. Hongfeng Zhou\nChairman & CEO"],
  ["许文明 教授\n产研联席负责人", "Prof. Wenming Xu\nCo-Head of Product & R&D"],
  ["香港中文⼤学/四川大学生殖医学联合实验室主任\n发表美国科学院院刊、殖与不孕等SCI⼗余篇\n四川省“千⼈计划”特聘专家”\n哥伦比亚⼤学肿瘤遗传研究 所遗传学博士后\n博士生导师，教授", "Director, CUHK / Sichuan University Joint Laboratory of Reproductive Medicine\nPublished 10+ SCI papers including PNAS and Fertility & Sterility\nSichuan Province Thousand Talents Program distinguished expert\nPostdoctoral fellow in cancer genetics, Columbia University\nDoctoral advisor and professor"],
  ["侯苇\n执行总经理", "Wei Hou\nExecutive General Manager"],
  ["10+年国安系统级项目研发设计经历\n曾任职多家科技公司CTO\n深度学习、图像识别、数据挖掘领域资深工程和项目经验\n清华大学电子工程系学士 \n清华大学微电子专业硕士", "10+ years of national-security system-level project R&D and design experience\nFormer CTO at multiple technology companies\nSenior engineering and project experience in deep learning, image recognition, and data mining\nB.S. in Electronic Engineering, Tsinghua University\nM.S. in Microelectronics, Tsinghua University"],
  ["广州市科协委员，广东省青年企业家协会副会长\n武汉友芝友生物制药有限公司董事联合创始人\n武汉友芝友医疗科技股份有限公司董事联合创始人\n广州尊诺医疗有限公司董事长\n毕业于武汉华中科技大学同济医学院，临床医学博士", "Member, Guangzhou Association for Science and Technology; Vice Chair, Guangdong Young Entrepreneurs Association\nDirector and co-founder, Wuhan YZY Biopharma Co., Ltd.\nDirector and co-founder, Wuhan YZY Medical Technology Co., Ltd.\nChairman, Guangzhou Zunnuo Medical Co., Ltd.\nM.D. in Clinical Medicine, Tongji Medical College, Huazhong University of Science and Technology"],
  ["刘畅\n合伙人&董事", "Chang Liu\nPartner & Director"],
  ["成都市“海外高层次⼈才引进” 特聘专家\n曾任职灵动生物创始⼈CEO、 基元医学检验所创始⼈CEO\n曾任职默克Merck⼤区销售负责人\n四川省遗传学会理事，高新区青联委员\n谢菲尔德⼤学医学遗传学硕士", "Chengdu Overseas High-Level Talent Program distinguished expert\nFormer founder and CEO of Lingdong Bio; founder and CEO of Jiyuan Medical Laboratory\nFormer regional sales lead at Merck\nCouncil member, Sichuan Genetics Society; member, High-Tech Zone Youth Federation\nM.S. in Medical Genetics, University of Sheffield"],
  ["朴华生命团队董事及部分顾问专家", "Puhua Life Directors and Selected Advisors"],
  ["吴 哲\n学术专委会顾问\n（医学图像）", "Zhe Wu\nAcademic Committee Advisor\n(Medical Imaging)"],
  ["博士生导师、教授。国家“千人计划”人才，中科院医学工程研究所客座研究员，美国罗切斯特大学超声与成像系主任，四川省食药监管理局药品安全专家委员会专家, 中国医学装备协会远程超声专委会副主委。美国超声医学学会(AIUM)年度最佳新科学家奖获得者。", "Doctoral advisor and professor; National Thousand Talents Program expert; visiting researcher at the Chinese Academy of Sciences Institute of Medical Engineering; Director of Ultrasound and Imaging at the University of Rochester; expert on the Sichuan FDA drug-safety committee; Vice Chair of the Tele-Ultrasound Committee of the China Medical Equipment Association; recipient of the AIUM Best New Investigator Award."],
  ["岳焕勋 \n学术专委会顾问（临床医学）", "Huanxun Yue\nAcademic Committee Advisor (Clinical Medicine)"],
  ["硕士生导师，副教授，副主任医师。从事男性不育临床诊疗工作、男性生殖医学的应用基础研究、及医学教学30余年。在华西二院组建了临床男科及四川省人类精子库。中华医学会生殖医学分会人类精子库学组委员，卫生部及省卫生厅⼈类辅助生殖技术专家库专家、四川省医学会男科学分会委员。", "Master's advisor, associate professor, and associate chief physician. Over 30 years in male infertility clinical care, applied basic research in male reproductive medicine, and medical education. Established the clinical andrology department and Sichuan Human Sperm Bank at West China Second University Hospital. Member of the Human Sperm Bank Group, Reproductive Medicine Branch of the Chinese Medical Association; expert for Ministry and provincial assisted reproductive technology panels; member of the Sichuan Medical Association Andrology Branch."],
  ["李福平 \n学术专委会顾问\n（临床医学）", "Fuping Li\nAcademic Committee Advisor\n(Clinical Medicine)"],
  ["毕业于日本神户⼤学，博士。现任华西二院生殖男科、四川省⼈类精⼦库主任，四川省生殖医学分会青年委员会副主任委员。SYST BIOL REPROD MED、INT JUROL和生殖医学杂志的审稿专家。", "Ph.D., Kobe University, Japan. Current Director of Reproductive Andrology at West China Second University Hospital and the Sichuan Human Sperm Bank; Vice Chair of the Youth Committee, Sichuan Reproductive Medicine Branch; reviewer for Systems Biology in Reproductive Medicine, International Journal of Urology, and the Journal of Reproductive Medicine."],
  ["曾任职医联（中国领先的慢病管理平台）董事、运营副总裁，早期创始成员之一；曾任职医联创新药业董事（叮当快药合资公司)；中国初级卫生保健基金会互联网医院公益基金办公室主任；BCC、GLG等咨询公司医疗行业专家顾问。", "Former director and VP of operations at Medlinker, a leading chronic-disease management platform in China and one of its early founding members; former director at Medlinker Innovation Pharma, a Dingdang Kuaiyao JV; Director of the Internet Hospital Public Welfare Fund Office under the China Primary Health Care Foundation; healthcare expert consultant for BCC, GLG, and other consulting firms."],
  ["程锦 \n合伙人&董事", "Jin Cheng\nPartner & Director"],
  ["*即将有更多国家级各领域专家顾问加入朴华生命“学术专委会”", "* More national-level expert advisors across fields are expected to join Puhua Life's Academic Committee"],
  ["朴华生命团队", "Puhua Life Team"],
  ["已获批行业唯一精子形态学发明专利，知识产权布局完整，形成明确产业壁垒", "Approved for the industry's only sperm morphology invention patent, with a complete IP portfolio and clear industrial barriers"],
  ["已获批\n75项知识产权", "Approved\n75 IP assets"],
  ["其中", "Including"],
  ["包括6项发明专利", "6 invention patents"],
  ["审批中", "Under approval"],
  ["已获批", "Approved"],
  ["正在申报14项，\n其中4项发明专利", "14 filings in progress,\nincluding 4 invention patents"],
  ["朴华生命厚积薄发，已取得多个核心技术及业务的里程碑", "Puhua Life has built deep capabilities and reached multiple core technology and business milestones"],
  ["进军生殖医学，确定“新技术+男性生殖医学”发展方向并立项启动全自动精子质量分析仪一代机研发", "Entered reproductive medicine, defined the direction of new technology + male reproductive medicine, and launched first-generation fully automated sperm quality analyzer R&D"],
  ["全自动精子质量分析仪获得二类医疗器械注册许可证", "Fully automated sperm quality analyzer obtained Class II medical device registration"],
  ["多款染色液获得CFDA医疗器械注册许可证", "Multiple staining solutions obtained CFDA medical device registration"],
  ["注册“基于卷积神经网络深度学习算法的细胞微结构识别引擎”GeniConvo", "Registered GeniConvo, a cellular microstructure recognition engine based on convolutional neural-network deep-learning algorithms"],
  ["与华西二院签订协议共建国内首个男性生殖“大数据及人工智能”联合实验室", "Signed agreement with West China Second University Hospital to build China's first joint laboratory for male reproductive big data and AI"],
  ["获批行业首例“精子头部形态识别方法、装置及设备”发明专利", "Approved for the industry's first invention patent for sperm head morphology recognition method, device, and equipment"],
  ["成功研制国内首台高通量全自动精子染色仪", "Successfully developed China's first high-throughput fully automated sperm stainer"],
  ["获批行业首例“一种精子碎片化率检测方法、装置、设备及可读存储介质”发明专利", "Approved for the industry's first invention patent for a sperm fragmentation-rate detection method, device, equipment, and readable storage medium"],
  ["成功研制国内首款精子筛选微流控芯片产品并开始临床验证", "Successfully developed China's first sperm-selection microfluidic chip product and began clinical validation"],
  ["联合华西二院的“男科云实验室”网站正式启动上线", "The Andrology Cloud Laboratory website jointly built with West China Second University Hospital officially launched"],
  ["精子形态分析软件、精子核蛋白成熟度分析软件、精子DNA碎片率分析软件获得二类医疗器械注册许可证", "Sperm morphology analysis software, sperm nuclear protein maturity analysis software, and sperm DNA fragmentation analysis software obtained Class II medical device registration"],
  ["精子分析仪HS-3000获得二类医疗器械注册证", "HS-3000 sperm analyzer obtained Class II medical device registration"],
  ["国内首款高通量全自动精子分析仪HS-9000、精子质量分析软件获得二类医疗器械注册许可证", "China's first high-throughput fully automated sperm analyzer HS-9000 and sperm quality analysis software obtained Class II medical device registration"],
  ["精子DNA碎片检测、线粒体膜电位检测、活性氧检测等4个检测试剂盒获得二类医疗器械注册证", "Four test kits, including sperm DNA fragmentation, mitochondrial membrane potential, and ROS testing, obtained Class II medical device registration"],
  ["诱发顶体反应试剂盒，精液白细胞检测盒、核蛋白成熟度、质膜活性氧检测等4个检测试剂盒获得二类医疗器械注册证", "Four test kits, including induced acrosome reaction, semen leukocyte, nuclear protein maturity, and plasma-membrane ROS testing, obtained Class II medical device registration"],
  ["可比公司比较分析", "Comparable Company Analysis"],
  ["朴华产品竞品分析", "Puhua Product Competitive Analysis"],
  ["项目融资需求", "Financing Requirements"],
  ["融资金额", "Financing amount"],
  ["融资时间", "Financing timing"],
  ["估    值", "Valuation"],
  ["待定", "TBD"],
  ["融资轮次", "Financing round"],
  ["A 轮", "Series A"],
  ["多款二类医疗器械注册报证，以及两项产品III类医疗器械临床试验及注册报证（精子优选微流控芯片、精子磁性分选试剂盒，家用检测试剂盒，全自动CASA工作站等）", "Class II medical-device registration submissions for multiple products, plus Class III clinical trials and registration submissions for two products, including sperm-selection microfluidic chip, sperm magnetic separation kit, home testing kits, and fully automated CASA workstation"],
  ["增加研发投入，包括研发团队的扩张及设备的采购，新产品管线的储备", "Increase R&D investment, including R&D team expansion, equipment procurement, and new product pipeline reserves"],
  ["市场推广、人员、学术会议、媒体合作，布局C端市场", "Market promotion, staffing, academic conferences, media partnerships, and C-end market expansion"],
  ["谢  谢", "Thank You"],
  ["精子质量分析仪（软件)/便携式精子质量分析仪及专利取精杯、精子计数玻片", "Sperm quality analyzer (software) / portable sperm quality analyzer, patented semen collection cup, and sperm counting slide"],
  ["通过制片后染色观察精子细胞形态学。精子形态学分析是评价精子质量的重要指标", "Observes sperm cell morphology after slide preparation and staining. Sperm morphology analysis is an important indicator for evaluating sperm quality."],
  ["巴氏染色液、精子形态染色试剂盒（Diff-Quik快速染色法）", "Pap stain solution; morphology staining kit (Diff-Quik)"],
  ["I类备案证，预计2026年初取得II类注册证", "Class I filing certificate; Class II registration expected in early 2026"],
  ["基因AZF", "AZF gene"],
  ["针对少弱精或无精子症患者的检测，是男性精子生成障碍的重要遗传学因素之一", "Testing for oligo- or azoospermia; a key genetic factor in spermatogenesis disorders."],
  ["精子DNA碎片检测试剂盒（精子染色质扩散法）", "Sperm DNA fragmentation kit (SCD)"],
  ["精子DNA碎片检测试剂盒(流式细胞法)", "Sperm DNA fragmentation kit (flow cytometry)"],
  ["诱发精子顶体反应检测试剂盒（流式细胞法）", "Induced sperm acrosome reaction test kit (flow cytometry)"],
  ["精子顶体反应快速检测试剂盒（流式细胞法）", "Rapid sperm acrosome reaction test kit (flow cytometry)"],
  ["ROS活性氧", "ROS"],
  ["精子质膜活性氧/质膜完整性检测试剂盒（流式细胞法）", "Sperm plasma-membrane ROS / membrane integrity test kit (flow cytometry)"],
  ["精子质膜活性氧/线粒体活性氧检测试剂盒（流式细胞法）", "Sperm plasma-membrane ROS / mitochondrial ROS test kit (flow cytometry)"],
  ["精子线粒体膜电位/质膜完整检测试剂盒（流式细胞法）", "Sperm mitochondrial membrane potential / plasma-membrane integrity test kit (flow cytometry)"],
  ["精子核蛋白成熟度检测试剂盒（流式细胞法）", "Sperm nuclear protein maturity test kit (flow cytometry)"],
  ["精子核蛋白成熟度检测试剂盒（苯胺蓝染色法）", "Sperm nuclear protein maturity test kit (aniline blue staining)"],
  ["精子质量分析仪（软件）\n/全自动染色仪", "Sperm quality analyzer (software)\n/ fully automated stainer"],
  ["预计2026年底取得II类注册证", "Class II registration expected by the end of 2026"],
  ["用于对脱落细胞的组织细胞学染色", "Used for histocytological staining of exfoliated cells"],
  ["精子与碱性染料有较强的亲和力； 而细胞浆内含有碱性物质，与酸性染料的亲和力较强。巴氏染色利用细胞性质对细胞进行多色染色，细胞经染色后能清晰地显示细胞的结构，从而较容易发现异常细胞", "Sperm have strong affinity for basic dyes, while cytoplasm contains alkaline substances and has stronger affinity for acidic dyes. Papanicolaou staining uses cellular properties for multicolor staining, clearly showing cell structures and making abnormal cells easier to detect."],
  ["染色效果好，性能稳定", "Good staining quality and stable performance"],
  ["用于组织、细胞中过氧化物酶的染色", "Used for peroxidase staining in tissues and cells"],
  ["过氧化物酶阳性白细胞被染成棕色，而过氧化物酶阴性白细胞不着色。 通过显微镜下计数精液标本内被染成棕色细胞的数量，即可计算出精液标本内过氧化物酶阳性白细胞浓度", "Peroxidase-positive leukocytes stain brown, while peroxidase-negative leukocytes do not stain. Counting brown-stained cells in semen specimens under a microscope enables calculation of peroxidase-positive leukocyte concentration."],
  ["染色时间短，只需5-10min", "Short staining time: only 5-10 min"],
  ["正常精子 DNA 在经过酸变形和去除核蛋白后DNA 环附于残留的核结构扩散形成特征性的光晕,而 DNA 受损的精子不产生这种特征性的光晕或光晕很小。 因此，通过显微镜观察光晕的有无和大小可以判断精子 DNA 的完整性", "After acid denaturation and nuclear protein removal, normal sperm DNA loops diffuse around the residual nuclear structure to form a characteristic halo; sperm with damaged DNA do not form this halo or form only a small halo. Therefore, sperm DNA integrity can be judged microscopically by halo presence and size."],
  ["染色清晰，头部晕环饱满，区分度高", "Clear staining, full head halo, and high discrimination"],
  ["用于成年男性精子 DNA 碎片的染色", "Used for staining sperm DNA fragmentation in adult men"],
  ["用于神经组织、细胞和结缔组织的染色", "Used for staining nerve tissue, cells, and connective tissue"],
  ["不成熟精子的核蛋白成分为组蛋白， 富含赖氨酸残基。在酸性条件下，苯胺蓝与赖氨酸残基结合生成紫蓝色化合物， 从而指示不成熟核蛋白的存在，而核 蛋白成熟的精子则染成红色", "The nuclear protein component of immature sperm is histone, rich in lysine residues. Under acidic conditions, aniline blue binds lysine residues to form a blue-purple compound, indicating immature nuclear protein; sperm with mature nuclear protein stain red."],
  ["核蛋白不成熟的精子染紫蓝色或蓝色， 核蛋白成熟精子染红色", "Sperm with immature nuclear protein stain blue-purple or blue; sperm with mature nuclear protein stain red"],
  ["用于细胞浆的染色", "Used for cytoplasmic staining"],
  ["精子死亡后，细胞膜的通透性发生改变，伊红染料可以渗入，使精子头部染色成红色， 活细胞则不被染上色，苯胺黑形成的黑色背景使死、活精子的染色差异更容易观察", "After sperm death, membrane permeability changes and eosin can penetrate, staining the sperm head red; live cells remain unstained. The black background formed by aniline black makes live / dead staining differences easier to observe."],
  ["无色透明或被染成淡红色的精子为活精子，被染成红色或暗红色的精子为死精子", "Colorless, transparent, or pale-red sperm are live sperm; red or dark-red sperm are dead sperm"],
  ["精子形态染色试剂盒（Diff-Quik 快速染色法）", "Morphology staining kit (Diff-Quik)"],
  ["用于精子形态学分析前对精液涂片的染色处理", "Used for staining semen smears before sperm morphology analysis"],
  ["精子及细胞内不同等电点的蛋白质在相同的酸度下带不同的电荷，能选择性地结合相应的\n染料而着色", "Proteins in sperm and cells with different isoelectric points carry different charges at the same acidity and selectively bind corresponding dyes for staining."],
  ["精子DNA 碎片检测试剂盒( 流式细胞法)", "Sperm DNA fragmentation kit (flow cytometry)"],
  ["用于精子 DNA 碎片染色", "Used for sperm DNA fragmentation staining"],
  ["吖啶橙与变性精子单链 DNA 结合呈聚合物形式发出红或黄色荧光。 红荧光在总荧光中所占的比例反映了精子 DNA 完整性水平，可通过各种显微镜或计算机界面流式细胞仪来评价", "Acridine orange binds denatured single-stranded sperm DNA and emits red or yellow fluorescence in polymer form. The proportion of red fluorescence in total fluorescence reflects sperm DNA integrity and can be evaluated by microscopy or computer-interface flow cytometry."],
  ["normal部分为正常精子；HDS为高可染性精子，反应了精子核成熟度情况；DFI为DNA断裂精子，反应精子核完整性情况", "The normal region represents normal sperm; HDS represents high DNA stainability and reflects sperm nuclear maturity; DFI represents DNA-fragmented sperm and reflects sperm nuclear integrity."],
  ["精子活性氧联合染色液（DCFH+DA+PI 流式细胞法）", "Sperm ROS combined staining solution (DCFH + DA + PI flow cytometry)"],
  ["用于精子中活性氧类物质的染色", "Used for staining reactive oxygen species in sperm"],
  ["该染色液适用仪器为荧光显微镜和流式细胞仪，通过流式细胞仪检测荧光信号，可有效评估精子活性氧水平", "This stain is used with fluorescence microscopes and flow cytometers. Flow-cytometry fluorescence signals effectively assess sperm ROS levels."],
  ["Q4-1 区域代表低活性氧的死精子， \nQ4-2 代表有高活性氧的死精子， \nQ4-3 代表低活性氧的活精子， \nQ4-4 区域代表高活性氧的活精子。", "Q4-1 represents dead sperm with low ROS;\nQ4-2 represents dead sperm with high ROS;\nQ4-3 represents live sperm with low ROS;\nQ4-4 represents live sperm with high ROS."],
  ["精子活性氧联合染色液（DCFH-DA+MitoSOX Red 流式细胞法）", "Sperm ROS combined staining solution (DCFH-DA + MitoSOX Red flow cytometry)"],
  ["该染色液适用仪器为荧光显微镜和流式细胞仪，可同时检测过氧化氢和线粒体超氧阴离子，一次检测出2个项目结果，效率加倍；还可同时检测精子质膜活性氧含量和精子线粒体活性氧含量，检测更全面", "This stain is used with fluorescence microscopes and flow cytometers. It simultaneously detects hydrogen peroxide and mitochondrial superoxide anion, producing two results in one test and doubling efficiency; it also measures sperm plasma-membrane ROS and mitochondrial ROS for more comprehensive testing."],
  ["用于成年男性精液脱落细胞的染色", "Used for staining exfoliated cells in adult male semen"],
  ["精子脱落细胞染色试剂盒由两种染料组成，分别是酸性染料伊红和碱性染料美兰组成的瑞氏染料，以及伊红和天青组成的吉氏染料。由于精子内各组分的异嗜性导致精子被染成紫蓝、紫红或粉红色，而吉氏染料溶解后的天青对细胞核着色较好，从而对精液中的各阶段的生精细胞或其他脱落细胞进行染色。", "The sperm exfoliated-cell staining kit consists of two dyes: Wright's stain made from acidic eosin and basic methylene blue, and Giemsa stain made from eosin and azure. Because sperm components are heterophilic, sperm stain blue-purple, purple-red, or pink; azure in dissolved Giemsa stain colors nuclei well, enabling staining of spermatogenic cells at different stages and other exfoliated cells in semen."],
  ["染色效果好，染色稳定", "Good and stable staining"],
  ["精子线粒体膜电位染色试剂盒\n（JC-1 流式细胞法）", "Sperm mitochondrial membrane-potential staining kit\n(JC-1 flow cytometry)"],
  ["用于成年男性精子线粒体的染色", "Used for staining mitochondria in adult male sperm"],
  ["细胞活动的能量主要来自ATP，而80%以上的ATP是在线粒体中合成的，其功能状态直接影响了精子的运动，进一步影响其受精能力。该产品联合检测JC-1和PI两个指标，更加全面的检测活精子线粒体膜电位。", "Cellular activity is powered mainly by ATP, over 80% of which is synthesized in mitochondria. Mitochondrial function directly affects sperm motion and fertilization ability. This product jointly detects JC-1 and PI for a more comprehensive assessment of live sperm mitochondrial membrane potential."],
  ["用于精子核蛋白成熟度染色,检测精子细胞中鱼精蛋白含量", "Used for sperm nuclear protein maturity staining and measuring protamine content in sperm cells"],
  ["色霉素A3（CMA3）是一种DNA荧光染料，通过结合到DNA小沟，CMA3能够调控与DNA促旋酶的竞争性抑制，计数CMA3染色阳性精子所占比例，可反映精子鱼精蛋白的缺失情况。是检测精子染色质中鱼精蛋白缺乏的有用工具。", "Chromomycin A3 (CMA3) is a DNA fluorescent dye. By binding to the DNA minor groove, CMA3 competitively inhibits DNA gyrase. The percentage of CMA3-positive sperm reflects protamine deficiency and is a useful tool for detecting protamine deficiency in sperm chromatin."],
  ["图片显示值即为CAM3染色阳性率", "The displayed image value is the CMA3 staining positivity rate"],
  ["诱发精子顶体反应染色试剂盒\n( 流式细胞法)", "Induced sperm acrosome reaction staining kit\n(flow cytometry)"],
  ["用于检测精子的顶体反应发生率", "Used to detect the sperm acrosome reaction rate"],
  ["顶体反应是指精子获能后，在输卵管壶腹部与卵相遇后，顶体开始产生的一系列改变顶体反应是受精作用的反应之一，受钙离子的调节。反应过程较长，包括顶体受体的激活、顶体膜与精细胞质膜融合、顶体中水解酶的释放、透明带的水解等，最终导致精细胞质膜与卵细胞质膜的融合。", "The acrosome reaction refers to a series of acrosomal changes after sperm capacitation and contact with the egg in the ampulla of the fallopian tube. It is one of the fertilization reactions and is regulated by calcium ions. The process includes acrosome receptor activation, fusion of the acrosomal membrane with the sperm plasma membrane, release of acrosomal hydrolases, zona pellucida hydrolysis, and ultimately fusion of sperm and egg plasma membranes."],
  ["用于筛选高质量精子（例如精子DNA碎片率显著降低）", "Used to select high-quality sperm, for example with significantly reduced sperm DNA fragmentation"],
  ["通过模拟精子在阴道的迁移运动过程，利用精子的趋化运动，最具活力和功能的精子向上游动通过微流控滤膜，而活力较弱的精子则被留下。在样本处理过程中，精子从进样室通过微流控滤膜迁移到筛选后精子室，在37°C温育30分钟，从而收集到更多活力较强的健康精子。", "By simulating sperm migration in the vagina and using chemotactic movement, the most motile and functional sperm swim upward through a microfluidic membrane while weaker sperm remain behind. During sample processing, sperm migrate from the loading chamber through the membrane into the selected-sperm chamber and are incubated at 37 C for 30 minutes, collecting more healthy, highly motile sperm."],
  ["优选后", "After selection"],
  ["一次性使用采样管筛选后精子DNA碎片率显著降低，低于1%", "After selection with the single-use sampling tube, sperm DNA fragmentation is significantly reduced to below 1%"],
  ["胚胎移植", "Embryo transfer"],
  ["妊娠检测及分娩", "Pregnancy testing and delivery"],
  ["受精", "Fertilization"],
  ["•受精率", "- Fertilization rate"],
  ["控制性卵巢刺激", "Controlled ovarian stimulation"],
  ["胚胎发育管理", "Embryo development management"],
  ["• Gn刺激天数；Gn用量", "- Gn stimulation days; Gn dose"],
  ["•卵裂率；D3/D5胚胎数；D3胚胎形 成率；囊胚形成率；D3/D5胚胎质量; 优质胚胎率", "- Cleavage rate; D3/D5 embryo count; D3 embryo formation rate; blastocyst formation rate; D3/D5 embryo quality; high-quality embryo rate"],
  ["•可移植胚胎率；冷冻复苏 成功率；着床率", "- Transferable embryo rate; freeze-thaw recovery success rate; implantation rate"],
  ["获卵数；Mil卵数；精子活力；精子碎片率", "Oocyte count; MII oocyte count; sperm motility; sperm fragmentation rate"],
  ["取卵/取精；卵子/精子评估与选择", "Oocyte / sperm retrieval; oocyte / sperm evaluation and selection"],
  ["患者评估", "Patient evaluation"],
  ["半自动精子质量分析仪HS-3000", "Semi-automated Sperm Quality Analyzer HS-3000"],
  ["全自动CASA工作站HS-5000", "Fully Automated CASA Workstation HS-5000"],
  ["精子质量分析仪(家用)", "Sperm Quality Analyzer (home use)"],
  ["精子形态检测试剂盒（巴氏染色法）", "Sperm morphology test kit (Papanicolaou staining)"],
  ["精子形态检测试剂盒（diff-quik染色法）", "Sperm morphology test kit (Diff-Quik staining)"],
  ["精子存活率检测试剂盒（伊红-苯胺黑染色法）", "Sperm survival-rate test kit (eosin-aniline black staining)"],
  ["精子微流控芯片", "Sperm microfluidic chip"],
  ["精子功能性检测类试剂盒", "Sperm functional testing kits"],
  ["一种精子碎片化率检测方法、装置、设备及可读存储介质", "Sperm fragmentation-rate detection method, device, equipment, and readable storage medium"],
  ["一种生物体液样本的检测装置", "Biological fluid sample testing device"],
  ["一种智能显微镜", "Intelligent microscope"],
  ["精子头部形态识别方法、装置及设备", "Sperm head morphology recognition method, device, and equipment"],
  ["一种光电感应位置控制装置及方法", "Photoelectric sensing position-control device and method"],
  ["一种基于神经网络的精子尾部检测方法及其系统", "Neural-network-based sperm tail detection method and system"],
  ["精子存活率检测装置", "Sperm survival-rate detection device"],
  ["一种基于神经网络算法的精子存活率检测方法", "Neural-network-algorithm-based sperm survival-rate detection method"],
  ["一种基于神经网络算法的精子核蛋白成熟度识别方法", "Neural-network-algorithm-based sperm nuclear protein maturity recognition method"],
  ["一种精子分析仪", "Sperm analyzer"],
  ["全自动精子分析仪", "Fully automated sperm analyzer"],
  ["细胞筛选芯片", "Cell selection chip"],
  ["包装盒（苯胺蓝染色液）", "Packaging box (aniline blue stain solution)"],
  ["一种电动片夹", "Electric slide holder"],
  ["一种显微镜的玻片仓", "Microscope slide magazine"],
  ["一种显微镜移动载物台", "Microscope movable stage"],
  ["一种玻片储盒", "Slide storage box"],
  ["一种智能移动终端显微镜", "Intelligent mobile-terminal microscope"],
  ["一种卵磷脂球制备装置-", "Lecithin body preparation device"],
  ["基于SCD法的精子DNA碎片化率分析软件V1.0", "Sperm DNA fragmentation analysis software based on SCD method V1.0"],
  ["基于SCSA方法的精子DNA碎片化率分析软件V1.0", "Sperm DNA fragmentation analysis software based on SCSA method V1.0"],
  ["基于人工智能的精子形态分析软件V1.0", "AI-based sperm morphology analysis software V1.0"],
  ["精子自动化染色智能控制平台V1.0", "Intelligent control platform for automated sperm staining V1.0"],
  ["精子核成熟度在线分析系统V1.0", "Online sperm nuclear maturity analysis system V1.0"],
  ["生殖医学服务移动端在线诊疗软件V1.0", "Mobile online diagnosis and treatment software for reproductive medicine services V1.0"],
  ["精子质量智能分析平台V1.0", "Intelligent sperm quality analysis platform V1.0"],
  ["精子显微图像智能采集平台V1.0", "Intelligent sperm microscopic image acquisition platform V1.0"],
  ["呱呱备孕医患健康服务软件（IOS版）", "Guagua Preconception doctor-patient health service software (iOS)"],
  ["呱呱备孕医患健康服务软件医生版系统（IOS版）", "Guagua Preconception doctor-side health service system (iOS)"],
  ["呱呱备孕医患健康服务软件（android版）", "Guagua Preconception doctor-patient health service software (Android)"],
  ["呱呱备孕医患健康服务软件医生版系统（android版）", "Guagua Preconception doctor-side health service system (Android)"],
  ["男性生育力评价软件V1.0", "Male fertility evaluation software V1.0"],
  ["第36331297号", "No. 36331297"],
  ["第36323565号", "No. 36323565"],
  ["立足于生殖医学领域，开发自主原创的高价值临床诊断、诊疗技术和产品，将大数据、人工智能、精密仪器、互联网技术与体外诊断、辅助生殖相结合，为生殖医学检验、临床应用提供一体化解决方案。", "Focused on reproductive medicine, Puhua develops proprietary high-value clinical diagnostics, diagnosis-and-treatment technologies, and products, combining big data, AI, precision instruments, internet technology, IVD, and assisted reproduction to provide integrated solutions for reproductive medicine testing and clinical applications."],
  ["博锐德是一家为不孕不育诊断及辅助生殖治疗提供自动化检测平台与配套产品的集研发、生产和销售为一体的高新技术企业。", "Boread is a high-tech enterprise integrating R&D, production, and sales, providing automated testing platforms and supporting products for infertility diagnosis and assisted reproductive treatment."],
  ["浙江星博生物科技股份有限公司专注于不孕不育类生物诊断试剂的研发、生产和销售，现阶段业务主要为精子类诊断试剂生产与销售，主要产品为精子FACS功能检测、精子形态学染色检测、胚胎实验室耗材、精子、卵子处理试剂。", "Zhejiang Xingbo Bio focuses on R&D, production, and sales of infertility-related biological diagnostic reagents. Its current business is mainly sperm diagnostic reagents, including sperm FACS functional testing, sperm morphology staining, embryology lab consumables, and sperm / oocyte processing reagents."],
  ["是一家以医疗图像处理，模式及人工智能识别，自动化控制为核心竞争力、集研发、生产、销售为一体的医疗器械生产公司。", "A medical-device manufacturer integrating R&D, production, and sales, with core strengths in medical image processing, pattern and AI recognition, and automation control."],
  ["微查是一家专注于做家用智能精子质量检测产品的公司，目前推出微查精子检测仪，提供了恒温装置来保证精液液化的条件。实现用户在家自查精子质量。", "WeCheck focuses on home-use intelligent sperm quality testing products. Its sperm tester includes a constant-temperature device to ensure semen liquefaction conditions, enabling users to self-check sperm quality at home."],
  ["体外诊断试剂\n和实验室设备", "IVD reagents\nand laboratory equipment"],
  ["二类医疗器械，可分析精子常规活力数据（活动率、浓度、颜色、总数）", "Class II medical device that analyzes routine sperm motility data (motility rate, concentration, color, total count)"],
  ["【检验诊断】精子质量分析仪、全自动染色仪、便携式精子分析仪、AI智能分析软件（形态、DFI、成熟度、活力）、男性生育力大数据SaaS\n【治疗改善】精子优选微流控芯片、数字疗法APP呱呱备孕", "[Testing and diagnosis] Sperm quality analyzer, fully automated stainer, portable sperm analyzer, AI analysis software (morphology, DFI, maturity, motility), male fertility big-data SaaS\n[Treatment improvement] Sperm selection microfluidic chip, Guagua Preconception digital therapeutics app"],
  ["精液样本采集产品、精子功能分析产品、精液生化免疫分析产品、实验装置及设备系列产品", "Semen sample collection products, sperm functional analysis products, semen biochemical / immunoassay products, and laboratory apparatus / equipment series"],
  ["精子DNA完整性检测设备", "Sperm DNA integrity testing equipment"],
  ["精子质量分析仪、全自动精子染色机、精子形态染色自动分析系统、精子DNA完整率分析系统、精子荧光存活率分析系统", "Sperm quality analyzer, fully automated sperm stainer, automatic sperm morphology staining analysis system, sperm DNA integrity analysis system, and fluorescent sperm survival-rate analysis system"],
  ["目前仅推出一款居家精子质量检测设备，有二代精子产品和女性生育检测产品在开发中", "Currently only one home sperm quality testing device has been launched; second-generation sperm products and female fertility testing products are in development"],
  ["华西附二院、锦欣医院、中信湘雅医院、北医三院", "West China Second University Hospital, Jinxin Hospital, CITIC-Xiangya Hospital, Peking University Third Hospital"],
  ["广东省计生所\n深圳市妇女儿童医院", "Guangdong Family Planning Institute\nShenzhen Maternity & Child Healthcare Hospital"],
  ["生殖医学国家重点实验室、国家辅助生殖与优生工程技术中心、南京医科大学", "State Key Laboratory of Reproductive Medicine, National Engineering Center for Assisted Reproduction and Eugenics, Nanjing Medical University"],
  ["To C居家使用产品，\n无需临床资源", "To-C home-use product,\nno clinical resources required"],
  ["生育力大数据SaaS平台，云检测平台", "Fertility big-data SaaS platform and cloud testing platform"],
  ["AI分析", "AI analysis"],
  ["赛司", "Saisi"],
  ["35-70个", "35-70 samples"],
  ["软件分析", "Software analysis"],
  ["人工分析", "Manual analysis"],
  ["DFI/活性氧（双指标）/线粒体/色霉素A3/顶体反应等", "DFI / ROS (dual indicators) / mitochondria / CMA3 / acrosome reaction, etc."],
  ["DFI/活性氧（双指标）/线粒体/色霉素A3", "DFI / ROS (dual indicators) / mitochondria / CMA3"],
  ["DFI/活性氧（单指标）/线粒体/色霉素A3", "DFI / ROS (single indicator) / mitochondria / CMA3"],
  ["活性氧检测指标少，且分群不明显，稳定性较差；", "ROS testing has fewer indicators, unclear clustering, and weaker stability;"],
]);

for (const [source, target] of [
  ["精子脱落细胞染色试剂盒", "Sperm exfoliated-cell staining kit"],
  ["精子ZP蛋白磁性分选（检测）试剂盒", "Sperm ZP protein magnetic separation / testing kit"],
  ["精子凋亡细胞磁性分选（检测）试剂盒", "Apoptotic sperm magnetic separation / testing kit"],
  ["家庭精液浓活检测试剂盒", "Home semen concentration and motility test kit"],
  ["精子色霉素A3(CMA3)染色试剂盒", "Sperm chromomycin A3 (CMA3) staining kit"],
  ["无", "None"],
  ["2019年12月", "Dec 2019"],
  ["2019年10月", "Oct 2019"],
  ["2020年9月", "Sep 2020"],
  ["2020年1月", "Jan 2020"],
  ["2021年2月", "Feb 2021"],
  ["2020年10月", "Oct 2020"],
  ["2021年11月", "Nov 2021"],
  ["2021年9月", "Sep 2021"],
  ["2023年5月", "May 2023"],
  ["2022年1月", "Jan 2022"],
  ["2023年9月", "Sep 2023"],
  ["2024年6月", "Jun 2024"],
  ["2024年8月", "Aug 2024"],
  ["2024年12月", "Dec 2024"],
  ["采用人工智能深度学习技术，对模型进行大数据学习，拥有超高的识别率和准确度。", "Uses AI deep-learning technology and big-data model training to achieve very high recognition and accuracy."],
  ["对于多样化的精子样本，数学模型不能很好的应对样本的变化，造成识别率低，准确度低。", "For diverse sperm samples, mathematical models cannot adapt well to sample variation, resulting in lower recognition and accuracy."],
]) exact.set(source, target);

const phrasePairs = [
  ["检测试剂盒", "test kit"],
  ["试剂盒", "kit"],
  ["流式细胞法", "flow cytometry"],
  ["快速染色法", "rapid staining method"],
  ["巴氏染色法", "Papanicolaou staining"],
  ["苯胺蓝染色法", "aniline blue staining"],
  ["伊红-苯胺黑染色法", "eosin-aniline black staining"],
  ["便携式", "portable "],
  ["家用", "home-use"],
  ["半自动", "semi-automated "],
  ["朴华生命", "Puhua Life"],
  ["朴华科技", "Puhua Technology"],
  ["朴华", "Puhua"],
  ["检测指标", "Testing indicator"],
  ["指标描述", "Indicator description"],
  ["相关病症", "Related condition"],
  ["适用场景", "Applicable scenario"],
  ["试剂产品", "reagent product"],
  ["仪器产品", "instrument product"],
  ["报证情况", "Registration status"],
  ["精子质量分析仪", "Sperm Quality Analyzer"],
  ["精子质量分析软件", "Sperm Quality Analysis Software"],
  ["全自动染色仪", "Fully Automated Stainer"],
  ["便携式精子分析仪", "portable sperm analyzer"],
  ["精子计数玻片", "sperm counting slide"],
  ["专利取精杯", "patented semen collection cup"],
  ["精子流式自动分析软件", "automatic sperm flow-cytometry analysis software"],
  ["精子形态染色试剂盒", "sperm morphology staining kit"],
  ["精子DNA碎片检测试剂盒", "sperm DNA fragmentation test kit"],
  ["精子活性氧联合染色液", "sperm ROS combined staining solution"],
  ["精子线粒体膜电位染色试剂盒", "sperm mitochondrial membrane-potential staining kit"],
  ["精子色霉素A3(CMA3)染色试剂盒", "sperm chromomycin A3 (CMA3) staining kit"],
  ["诱发精子顶体反应染色试剂盒", "induced sperm acrosome reaction staining kit"],
  ["一次性使用采样管", "single-use sampling tube"],
  ["微流控精子筛选器", "microfluidic sperm selector"],
  ["精子ZP蛋白磁性分选（检测）试剂盒", "sperm ZP protein magnetic separation / testing kit"],
  ["精子凋亡细胞磁性分选（检测）试剂盒", "apoptotic sperm magnetic separation / testing kit"],
  ["家庭精液浓活检测试剂盒", "home semen concentration and motility test kit"],
  ["体外诊断试剂", "IVD reagents"],
  ["全自动高通量设备", "fully automated high-throughput equipment"],
  ["AI辅诊软件", "AI-assisted diagnosis software"],
  ["微流控芯片", "microfluidic chip"],
  ["数字疗法平台", "digital therapeutics platform"],
  ["实验室设备", "laboratory equipment"],
  ["仪器和分析系统", "instruments and analysis systems"],
  ["检测精子运动能力、密度", "tests sperm motility and density"],
  ["检测精浆各项参数", "tests semen plasma parameters"],
  ["检测精液中白细胞数量", "tests leukocyte count in semen"],
  ["检测精子DNA完整性", "tests sperm DNA integrity"],
  ["检测精子顶体功能", "tests sperm acrosome function"],
  ["检测精子活性氧水平", "tests sperm ROS level"],
  ["检测精子线粒体功能", "tests sperm mitochondrial function"],
  ["检测精子核成熟度", "tests sperm nuclear maturity"],
  ["检测精子质膜完整性", "tests sperm membrane integrity"],
  ["检测精液脱落细胞", "tests exfoliated cells in semen"],
  ["检测精子总浓度及活力精子", "tests total sperm concentration and motile sperm"],
  ["筛选高质量精子", "selects high-quality sperm"],
  ["筛除凋亡精子", "removes apoptotic sperm"],
  ["筛选与ZP蛋白结合精子，高效率精卵结合", "selects sperm binding to ZP protein for efficient sperm-egg binding"],
  ["巴氏染色液", "Pap stain solution"],
  ["过氧化物酶(POX) 染色液", "POX stain solution"],
  ["苯胺蓝染色液", "aniline blue stain"],
  ["伊红染色液", "eosin stain"],
  ["精子脱落细胞染色试剂盒", "sperm exfoliated-cell staining kit"],
  ["形态学", "Morphology"],
  ["精浆生化", "Seminal plasma biochemistry"],
  ["白细胞分析", "Leukocyte analysis"],
  ["顶体", "Acrosome"],
  ["线粒体膜电位", "Mitochondrial membrane potential"],
  ["精子核成熟度", "Sperm nuclear maturity"],
  ["精子存活率", "Sperm survival rate"],
  ["脱落细胞", "Exfoliated cells"],
  ["精子优选", "Sperm selection"],
  ["精子浓度活力", "Sperm concentration and motility"],
  ["少精子症", "Oligospermia"],
  ["弱精子症", "Asthenospermia"],
  ["畸形精子症", "Teratospermia"],
  ["白细胞精子症", "Leukocytospermia"],
  ["脓精子症", "Pyospermia"],
  ["无精子症", "Azoospermia"],
  ["反复流产", "recurrent miscarriage"],
  ["不孕不育", "infertility"],
  ["优生优育", "healthy conception and birth"],
  ["在研产品", "in-development product"],
  ["在研项目", "in-development project"],
  ["I类备案证", "Class I filing certificate"],
  ["II类注册证", "Class II registration certificate"],
  ["二类医疗器械", "Class II medical device"],
  ["一类证", "Class I certificate"],
  ["二类证", "Class II certificate"],
  ["序号", "No."],
  ["知识产权名称", "IP name"],
  ["类别", "Category"],
  ["授权号或申请号", "Grant / application number"],
  ["发明专利", "Invention patent"],
  ["外观专利", "Design patent"],
  ["实用新型", "Utility model"],
  ["软件著作权", "Software copyright"],
  ["商标注册证", "Trademark registration certificate"],
  ["商标注册", "Trademark registration"],
  ["维度", "Dimension"],
  ["公司介绍", "Company profile"],
  ["业务类型", "Business type"],
  ["产品管线", "Product pipeline"],
  ["临床资源", "Clinical resources"],
  ["大数据平台", "Big-data platform"],
  ["人工智能读片", "AI image reading"],
  ["检测项目", "Testing items"],
  ["产品组成", "Product composition"],
  ["检测通量", "Testing throughput"],
  ["检测方式", "Testing method"],
  ["分析速度（单个样本）", "Analysis speed (single sample)"],
  ["准确度", "Accuracy"],
  ["主要项目", "Main items"],
  ["检测效果", "Testing performance"],
  ["数据分析", "Data analysis"],
  ["镜检平台", "Microscopy platform"],
  ["流式平台", "Flow-cytometry platform"],
  ["人工智能分析软件，分析速度快。", "AI analysis software with fast analysis speed."],
  ["人工计数判读200个精子", "Manual counting and reading of 200 sperm"],
  ["数学模型分析速度较慢", "Slower mathematical-model analysis"],
  ["识别率高", "High recognition rate"],
  ["参差不齐", "Uneven"],
  ["识别率较低", "Lower recognition rate"],
  ["采用人工智能深度学习技术，对模型进行大数据学习，拥有超高的识别率和准确度。", "Uses AI deep-learning technology and big-data model training to achieve very high recognition and accuracy."],
  ["结果判读受主观判读影响，非常依赖检测人员经验。", "Result interpretation is subjective and highly dependent on operator experience."],
  ["对于多样化的精子样本，数学模型不能很好的应对样本的变化，造成识别率低，准确度低。", "For diverse sperm samples, mathematical models cannot adapt well to sample variation, resulting in lower recognition and accuracy."],
  ["检测稳定好；检测背景低，细胞分群明显。", "Stable testing, low background, and clear cell clustering."],
  ["活性氧检测背景高，分群不明显；", "ROS testing has high background and unclear clustering;"],
  ["活性氧检测指标少，且分群不明显，稳定性较差；", "ROS testing has fewer indicators, unclear clustering, and weaker stability;"],
  ["DFI检测稳定好", "Stable DFI testing"],
  ["配套分析软件，能快速分析结果，出具报告；", "Supporting analysis software rapidly analyzes results and generates reports;"],
  ["人工分析。对分析人员要求较高，结果依赖分析人员经验。", "Manual analysis; requires experienced analysts and results depend on analyst expertise."],
  ["DFI配套分析软件，能快速分析结果，出具报告；", "DFI supporting analysis software rapidly analyzes results and generates reports;"],
  ["单个", "single sample"],
  ["形态和DFI检测", "Morphology and DFI testing"],
  ["形态、DFI、核成熟度等", "Morphology, DFI, nuclear maturity, etc."],
  ["浓度活力、形态、碎片、核成熟度、白细胞等", "Concentration / motility, morphology, fragmentation, nuclear maturity, leukocytes, etc."],
  ["试剂+仪器（软件）", "Reagents + instrument (software)"],
  ["分析仪器", "Analysis instrument"],
  ["流式细胞仪", "Flow cytometer"],
  ["博锐德", "Boread"],
  ["星博生物", "Xingbo Bio"],
  ["赛司医疗", "Saisi Medical"],
  ["微查", "WeCheck"],
  ["安科", "Anke"],
  ["北昂", "Beiang"],
  ["星博", "Xingbo"],
  ["成都", "Chengdu"],
  ["广州", "Guangzhou"],
  ["北京", "Beijing"],
  ["长沙", "Changsha"],
  ["上海", "Shanghai"],
  ["杭州", "Hangzhou"],
  ["类型", "Type"],
  ["产品名称", "Product name"],
  ["时间轴", "Timeline"],
  ["设备", "Equipment"],
  ["软件", "Software"],
  ["试剂", "Reagents"],
  ["销售", "Sales"],
];

const chartText = new Map([
  ["不孕症患病率", "Infertility prevalence"],
  ["2016年", "2016"],
  ["2017年", "2017"],
  ["2018年", "2018"],
  ["2019年E", "2019E"],
  ["2020年E", "2020E"],
  ["2021年E", "2021E"],
  ["2022年E", "2022E"],
  ["2023年E", "2023E"],
  ["比例", "Share"],
  ["精子精液异常", "Sperm / semen abnormalities"],
  ["精索静脉曲张", "Varicocele"],
  ["前列腺炎", "Prostatitis"],
  ["性功能障碍", "Sexual dysfunction"],
  ["男方原因", "Male factor"],
  ["女方原因", "Female factor"],
  ["其他因素", "Other factors"],
  ["共同因素", "Combined factors"],
  ["系列 1", "Series 1"],
  ["人口数量", "Population"],
  ["经批准开展人类辅助生殖技术的医疗机构（单位：家）", "Approved ART institutions (count)"],
  ["IVF取卵周期总数（单位：千个）", "Total IVF oocyte retrieval cycles (thousand)"],
  ["增速", "Growth rate"],
  ["融资额使用情况", "Use of proceeds"],
  ["注册报证", "Registration filings"],
  ["研发投入", "R&D investment"],
  ["市场推广", "Marketing"],
]);

function hasHan(value) {
  return /[\u3400-\u9fff]/.test(value);
}

function normalize(value) {
  return String(value ?? "")
    .replace(/\r/g, "")
    .trim();
}

function splitTranslate(value) {
  const lines = value.split("\n");
  if (lines.length <= 1) return undefined;
  const translated = lines.map((line) => (line.trim() ? translateText(line) : line)).join("\n");
  return translated === value ? undefined : translated;
}

function phraseTranslate(value) {
  let out = value;
  for (const [source, target] of phrasePairs) {
    out = out.split(source).join(target);
  }
  out = out
    .replace(/(\d{4})年(\d{1,2})月/g, "$2/$1")
    .replace(/(\d{4})年/g, "$1")
    .replace(/(\d{1,2})月/g, "$1")
    .replace(/(\d+)项/g, "$1 items")
    .replace(/（第(\d+)类）/g, "(Class $1)")
    .replace(/第(\d+)类/g, "Class $1")
    .replace(/（/g, "(")
    .replace(/）/g, ")")
    .replace(/，/g, ", ")
    .replace(/；/g, "; ")
    .replace(/。/g, ". ")
    .replace(/：/g, ": ")
    .replace(/、/g, ", ")
    .replace(/～/g, "-")
    .replace(/《/g, "")
    .replace(/》/g, "")
    .replace(/“|”/g, "\"")
    .replace(/（\s*/g, "(")
    .replace(/\s*）/g, ")")
    .replace(/\s+/g, " ")
    .trim();
  return out;
}

function translateText(value) {
  const original = String(value ?? "").replace(/\r/g, "");
  const clean = normalize(original);
  if (!clean) return original;
  if (!hasHan(clean)) return original;
  const exactHit = exact.get(clean);
  if (exactHit) return exactHit;
  const splitHit = splitTranslate(clean);
  if (splitHit && !hasHan(splitHit)) return splitHit;
  const phrased = phraseTranslate(clean);
  return phrased || original;
}

function collectUntranslated(container, label, untranslated) {
  if (hasHan(container)) untranslated.push({ label, text: container });
}

function setRichText(textObject, next) {
  const before = String(textObject);
  if (before === next) return false;
  try {
    textObject.set(next);
  } catch {}
  try {
    if (String(textObject) === before) textObject.replace(before, next);
  } catch {}
  if (String(textObject) === before) {
    try {
      textObject.set(next);
    } catch {}
  }
  try {
    textObject.typeface = "Calibri";
  } catch {}
  try {
    if (before.length > 0 && next.length > before.length * 1.1 && Number.isFinite(textObject.fontSize)) {
      const growth = next.length / Math.max(1, before.length);
      const scale = growth > 2.3 ? 0.68 : growth > 1.8 ? 0.75 : growth > 1.35 ? 0.84 : 0.92;
      textObject.fontSize = Math.max(6, textObject.fontSize * scale);
    }
  } catch {}
  return String(textObject) !== before;
}

async function renderFinal(presentation) {
  await fs.rm(finalPreviewDir, { recursive: true, force: true });
  await fs.rm(finalLayoutDir, { recursive: true, force: true });
  await fs.mkdir(finalPreviewDir, { recursive: true });
  await fs.mkdir(finalLayoutDir, { recursive: true });
  for (let index = 0; index < presentation.slides.items.length; index += 1) {
    const slide = presentation.slides.items[index];
    const padded = String(index + 1).padStart(2, "0");
    await saveBlobToFile(await presentation.export({ slide, format: "png", scale: 1 }), path.join(finalPreviewDir, `final-slide-${padded}.png`));
    await saveBlobToFile(await presentation.export({ slide, format: "layout" }), path.join(finalLayoutDir, `final-slide-${padded}.layout.json`));
  }
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd,
    encoding: options.encoding,
    maxBuffer: options.maxBuffer || 80 * 1024 * 1024,
  });
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || `${command} failed`).toString());
  }
  return result.stdout;
}

function escapeXmlText(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function patchChartXml(pptxPath) {
  const tmpDir = path.join(workspace, "chart-patch-work");
  await fs.rm(tmpDir, { recursive: true, force: true });
  await fs.mkdir(tmpDir, { recursive: true });
  run("unzip", ["-q", pptxPath, "-d", tmpDir]);
  const patchFiles = [];
  async function walk(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(file);
      else if (/(\.xml|\.xml\.rels|sharedStrings\.xml)$/.test(entry.name)) patchFiles.push(file);
    }
  }
  await walk(path.join(tmpDir, "ppt"));
  const xlsxFiles = [];
  async function walkEmbeddings(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true }).catch(() => [])) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) await walkEmbeddings(file);
      else if (/\.xlsx$/i.test(entry.name)) xlsxFiles.push(file);
    }
  }
  await walkEmbeddings(path.join(tmpDir, "ppt", "embeddings"));
  for (const file of patchFiles) {
    let xml = await fs.readFile(file, "utf8");
    let changed = false;
    for (const [source, target] of chartText) {
      if (xml.includes(source)) {
        xml = xml.split(source).join(escapeXmlText(target));
        changed = true;
      }
    }
    if (changed) await fs.writeFile(file, xml, "utf8");
  }
  for (const xlsx of xlsxFiles) {
    const xdir = `${xlsx}.unzipped`;
    await fs.rm(xdir, { recursive: true, force: true });
    await fs.mkdir(xdir, { recursive: true });
    run("unzip", ["-q", xlsx, "-d", xdir]);
    const shared = path.join(xdir, "xl", "sharedStrings.xml");
    try {
      let xml = await fs.readFile(shared, "utf8");
      let changed = false;
      for (const [source, target] of chartText) {
        if (xml.includes(source)) {
          xml = xml.split(source).join(escapeXmlText(target));
          changed = true;
        }
      }
      if (changed) await fs.writeFile(shared, xml, "utf8");
    } catch {}
    run("zip", ["-qr", xlsx, "."], { cwd: xdir });
    await fs.rm(xdir, { recursive: true, force: true });
  }
  run("zip", ["-qr", pptxPath, "."], { cwd: tmpDir });
  await fs.rm(tmpDir, { recursive: true, force: true });
}

async function main() {
  await ensureArtifactToolWorkspace(workspace);
  const { FileBlob, PresentationFile } = await importArtifactTool(workspace);
  let presentation;
  try {
    presentation = await PresentationFile.importPptx(await FileBlob.load(starterPptx));
  } catch (error) {
    console.warn(`Could not import template-starter.pptx; falling back to source PPTX import: ${error.message}`);
    presentation = await PresentationFile.importPptx(await FileBlob.load(sourcePptx));
  }
  const untranslated = [];
  let replacements = 0;

  for (let slideIndex = 0; slideIndex < presentation.slides.items.length; slideIndex += 1) {
    const slide = presentation.slides.items[slideIndex];
    for (const shape of slide.shapes.items) {
      if (!shape.text) continue;
      const before = String(shape.text).replace(/\r/g, "");
      const clean = normalize(before);
      if (!hasHan(clean)) continue;
      const next = translateText(before);
      if (hasHan(next)) collectUntranslated(next, `slide ${slideIndex + 1} shape ${shape.id}`, untranslated);
      if (setRichText(shape.text, next)) replacements += 1;
    }
    for (const table of slide.tables.items) {
      for (let row = 0; row < table.rowCount; row += 1) {
        for (let column = 0; column < table.columnCount; column += 1) {
          const cell = table.getCell(row, column);
          if (!cell?.text) continue;
          const before = String(cell.text).replace(/\r/g, "");
          const clean = normalize(before);
          if (!hasHan(clean)) continue;
          const next = translateText(before);
          if (hasHan(next)) collectUntranslated(next, `slide ${slideIndex + 1} table ${table.id} cell ${row},${column}`, untranslated);
          if (setRichText(cell.text, next)) replacements += 1;
        }
      }
    }
  }

  await fs.mkdir(path.dirname(outputPptx), { recursive: true });
  const pptx = await PresentationFile.exportPptx(presentation);
  await pptx.save(outputPptx);
  await patchChartXml(outputPptx);
  await renderFinal(presentation);
  await fs.writeFile(
    path.join(workspace, "qa", "translation-report.json"),
    `${JSON.stringify({ outputPptx, replacements, untranslated }, null, 2)}\n`,
    "utf8",
  );
  console.log(JSON.stringify({ outputPptx, replacements, untranslatedCount: untranslated.length }, null, 2));
}

main().catch((error) => {
  console.error(error.stack || error.message || String(error));
  process.exit(1);
});
