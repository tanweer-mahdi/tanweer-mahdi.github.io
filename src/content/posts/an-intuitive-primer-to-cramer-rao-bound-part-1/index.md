---
title: "An Intuitive Primer to Cramér-Rao Bound : Part 1"
description: "Firstly, pardon me for not using accented \"e\" while writing Cramer in the following text. Moreover, I will be using the acronym CRM (Cramer-Rao Bound) throughout the text."
date: 2020-08-20
section: math-and-tech
tags: []
draft: true
---
Firstly, pardon me for not using accented "e" while writing *Cramer* in the following text. Moreover, I will be using the acronym CRM (Cramer-Rao Bound) throughout the text.

This is basically my thought process in digesting Cramer-Rao bound. I reviewed several textbooks (which I have listed in the reference section) and many more tutorials. From those, I extracted an intuitive pathway toward understanding CRB. Before getting into CRB, we will need to understand Fisher Information Matrix. We will see, why this particular matrix is an "information matrix". While exploring the connection between information theory and Fisher Information Matrix, I will briefly outline ADAM, a standard stochastic optimizer popularly used in Deep Learning.

Before diving into the world of bounds, first we need to know why we need a bound? I will make it clear first. Let us say, you are developing an estimator which takes some data and spells out some estimates. The estimator can be parametric/non-parametric. The parametric approach attempts to describe the data using some parameters. I would like to view this using a metaphor. Let us say, a machine is generating the data you have in your hand. This machine is a "model". It can be a neural network or it can be a probability density function. Those parameters are like switch and knobs of that machine. We are looking for the best configuration of those switches and knobs which can generate the output which reassembles most with your data. In a probabilistic framework, we are looking for the most *likely* configuration of those switches and knobs that can generate the data you have with highest probability. The family of estimators which does it are known as *Maximum Likelihood Estimator*.

It is easier said than done though. Often the search-space can be incredibly vast over which you are looking for the best configuration of switches and knobs that *fits* your data most. But the good news is, there exist absurdly smart people out there who found ways to reach to the maximum likelihood estimate in fractions of seconds, depending on the problem of course. That's the different story. For now, we need a framework to assess those estimates. We need an universal benchmark. Cramer-Rao bound gives us that benchmark. Given the data, it sets a lower bound on the attainable performance of estimates in terms of Mean Squared Error (MSE).
