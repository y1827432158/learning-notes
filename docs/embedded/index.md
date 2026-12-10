# 嵌入式开发专栏

收录嵌入式硬件原理与底层开发的课堂笔记及工程速查。

## 已收录笔记

### [嵌入式之硬件电路基础](./hardware-circuit-basics)

涵盖电学基本概念、常见无源与有源器件、半导体导通特性及典型电路应用，内嵌常用公式速算工具。

- [1 电学基础](./hardware-circuit-basics#basics)：电流、电压、电阻、交直流电与常见定律（附速算工具）
- [2 常见电子元器件](./hardware-circuit-basics#components)：电阻、电容、电感、继电器、电源及万用表使用
- [3 模拟电路和半导体元器件](./hardware-circuit-basics#semiconductors)：二极管、三极管与 MOS 管导通特性
- [4 典型用例](./hardware-circuit-basics#applications)：特种与普通电阻应用、电容滤波耦合与旁路
- [5 附录](./hardware-circuit-basics#appendix)：常用电气符号速查与可调直流稳压电源使用

### [硬件电路基础习题集](./hardware-circuit-exercises)

配套课堂笔记的自测练习，共 25 题，支持折叠答案与本地打卡进度。

- [习题一：电学基础与无源器件](./hardware-circuit-exercises#set-1)：基本物理量、交直流电、欧姆定律、电阻与电容识读及节点电压计算（15 题）
- [习题二：半导体器件与电路计算](./hardware-circuit-exercises#set-2)：继电器、二极管、三极管、MOSFET 导通特性、LED 限流电阻与器件符号识别（10 题）

### [嵌入式之从零搭建计算机](./computer-from-scratch)

从二进制与逻辑门出发，系统学习数字电路与计算机组成原理，并在 Digital 中亲手完成 8 位简易单片机搭建与流水灯实验。

- [1 数字电路基础](./computer-from-scratch#digital-basics)：二进制数据表达、基础与复合逻辑门、加法器、锁存器、D 触发器与寄存器
- [2 计算机组成原理](./computer-from-scratch#computer-org)：冯·诺依曼与哈佛架构、CPU 结构、内存层次、三大总线、机器周期与 CISC/RISC
- [3 设计简单单片机](./computer-from-scratch#simple-mcu)：8 位 ALU、3-8 译码器、数据与指令内存、PC、指令集与控制器 CU、GPIO 流水灯
- [4 常用数字芯片选型速查](./computer-from-scratch#digital-chips)：与/或/非门芯片、`74HC245N`、`74HC138` 与 `DS1302` 实训选型

### [从零搭建计算机习题集](./computer-from-scratch-exercises)

配套课堂笔记与 Day 01~Day 03 每日一考的自测练习，共 10 题，支持折叠答案、本地打卡与知识点双向跳转。

- [Day 01：数字电路与逻辑门](./computer-from-scratch-exercises#day-1)：7 种常用逻辑门符号识别与输入输出口诀（1 题）
- [Day 02：计算机组成原理与 ALU](./computer-from-scratch-exercises#day-2)：冯·诺依曼模型、三大总线、复用器位宽、ALU 编码与桶式移位器（5 题）
- [Day 03：指令集、控制器与外设寻址](./computer-from-scratch-exercises#day-3)：PC、GPIO、使能译码逻辑与 8 bit 机器指令编写（4 题）

## 后续规划

- C 语言与嵌入式编程规范
- 单片机常用外设（GPIO、定时器、ADC、PWM）
- 常见通信协议（UART、I2C、SPI、CAN）
- RTOS 实时操作系统基础
